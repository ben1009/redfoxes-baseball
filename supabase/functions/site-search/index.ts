import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = [
  "https://ben1009.github.io",
  "http://localhost:8000",
  "http://localhost:3000",
  "http://localhost:5501",
  "http://127.0.0.1:8000",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5501",
];

const GEMINI_MODEL = "gemini-embedding-2";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:embedContent`;
const TARGET_DIM = 1536;
const RATE_LIMIT_WINDOW_SECONDS = 60;
const RATE_LIMIT_MAX_QUERIES = 30;
const UPSTASH_TIMEOUT_MS = 3000;
const localRateLimitWindows = new Map<string, { count: number; expiresAt: number }>();

function getCorsHeaders(request: Request) {
  const origin = request.headers.get("origin");
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin || "")
    ? origin
    : null;
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  if (allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
  }
  return headers;
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  corsHeaders: Record<string, string>
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function getClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function getRequestIp(request: Request) {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor
      .split(",")
      .map((ip) => ip.trim())
      .filter(Boolean);
    if (ips.length > 0) {
      // Use the last element (most recent proxy) rather than the first,
      // because the first elements can be spoofed by the client.
      // cf-connecting-ip and x-real-ip are checked first and are preferred.
      return ips[ips.length - 1];
    }
  }

  return "unknown";
}

function getRedisConfig() {
  const url = Deno.env.get("UPSTASH_REDIS_REST_URL");
  const token = Deno.env.get("UPSTASH_REDIS_REST_TOKEN");

  if (!url || !token) {
    throw new Error("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required");
  }

  return {
    url: url.replace(/\/+$/, ""),
    token,
  };
}

async function redisCommand(parts: string[]) {
  const { url, token } = getRedisConfig();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTASH_TIMEOUT_MS);
  try {
    const response = await fetch(`${url}/${parts.map(encodeURIComponent).join("/")}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Redis command failed with ${response.status}`);
    }

    const data = await response.json();
    return data.result;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function isRateLimited(request: Request): Promise<{ limited: boolean; shared: boolean }> {
  const ip = getRequestIp(request);
  const key = `rate_search:${ip}`;
  try {
    // Atomically initialise the counter with TTL on first creation.
    // This avoids the race condition where incr succeeds but expire
    // never runs (e.g. process crash), leaving a permanent key.
    const initialized = await redisCommand([
      "set",
      key,
      "1",
      "nx",
      "ex",
      RATE_LIMIT_WINDOW_SECONDS.toString(),
    ]);
    if (initialized === "OK") {
      return { limited: false, shared: true };
    }

    const current = await redisCommand(["incr", key]);
    return { limited: current > RATE_LIMIT_MAX_QUERIES, shared: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.warn("Upstash unavailable; using instance-local search rate limit:", message);
    return { limited: isLocallyRateLimited(key), shared: false };
  }
}

function isLocallyRateLimited(key: string) {
  const now = Date.now();
  const window = localRateLimitWindows.get(key);

  if (window && window.expiresAt > now) {
    window.count++;
    return window.count > RATE_LIMIT_MAX_QUERIES;
  }

  if (localRateLimitWindows.size >= 1000) {
    for (const [entryKey, entry] of localRateLimitWindows) {
      if (entry.expiresAt <= now) localRateLimitWindows.delete(entryKey);
    }
    // Preserve active windows. If the bounded fallback table is full, reject
    // new IPs until an existing window expires instead of letting them reset
    // their quota by repeatedly forcing an eviction.
    if (localRateLimitWindows.size >= 1000) return true;
  }

  localRateLimitWindows.set(key, {
    count: 1,
    expiresAt: now + RATE_LIMIT_WINDOW_SECONDS * 1000,
  });
  return false;
}

function truncateEmbedding(embedding: number[], targetDim: number): number[] {
  if (embedding.length <= targetDim) {
    return embedding;
  }
  return embedding.slice(0, targetDim);
}

async function generateEmbedding(query: string): Promise<number[] | null> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    console.warn("GEMINI_API_KEY not set; falling back to FTS-only search");
    return null;
  }

  try {
    const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: `models/${GEMINI_MODEL}`,
        content: {
          parts: [{ text: query }],
        },
        outputDimensionality: TARGET_DIM,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Gemini embedding error:", err);
      return null;
    }

    const data = await response.json();
    const values = data.embedding?.values;
    if (!values || !Array.isArray(values)) {
      console.error("Invalid Gemini response: missing embedding.values");
      return null;
    }

    return truncateEmbedding(values, TARGET_DIM);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Gemini embedding exception:", message);
    return null;
  }
}

function sanitizeQuery(query: string): string {
  return query
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 200);
}

function buildExcerpt(body: string, query: string): string {
  const maxLen = 120;
  const lowerBody = body.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const idx = lowerBody.indexOf(lowerQuery);

  let start = 0;
  let end = body.length;

  if (idx !== -1) {
    start = Math.max(0, idx - 50);
    end = Math.min(body.length, idx + query.length + 50);
  } else {
    end = Math.min(body.length, maxLen);
  }

  let excerpt = body.slice(start, end);
  if (start > 0) excerpt = "…" + excerpt;
  if (end < body.length) excerpt = excerpt + "…";
  return excerpt;
}

Deno.serve(async (request) => {
  const corsHeaders = getCorsHeaders(request);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== "GET") {
    return jsonResponse({ error: "Method Not Allowed" }, 405, corsHeaders);
  }

  try {
    const rateLimit = await isRateLimited(request);
    if (rateLimit.limited) {
      return jsonResponse({ error: "Rate limited" }, 429, corsHeaders);
    }

    const url = new URL(request.url);
    const rawQuery = url.searchParams.get("q") || "";
    const query = sanitizeQuery(rawQuery);

    if (!query) {
      return jsonResponse({ error: "Query is required" }, 400, corsHeaders);
    }

    // Avoid paid embedding calls while the shared limiter is unavailable.
    // The database search still works through its full-text branch.
    const embedding = rateLimit.shared ? await generateEmbedding(query) : null;
    const client = getClient();

    const { data, error } = await client.rpc("hybrid_search", {
      query_text: query,
      query_embedding: embedding,
      match_limit: 10,
    });

    if (error) {
      throw new Error(error.message);
    }

    const results = (data || []).map((row: Record<string, unknown>) => {
      const sectionId = String(row.section_id || "");
      const hash = sectionId ? `#${sectionId}` : "";
      return {
        page_path: row.page_path,
        page_title: row.page_title,
        section_id: sectionId,
        heading: row.heading,
        excerpt: buildExcerpt(String(row.body || ""), query),
        url: `${row.page_path}${hash}`,
        score: row.rrf_score,
      };
    });

    return jsonResponse({ results }, 200, corsHeaders);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Edge Function error:", message);
    return jsonResponse({ error: "Internal server error" }, 500, corsHeaders);
  }
});

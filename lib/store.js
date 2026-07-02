import { Redis } from '@upstash/redis';

// The entire app state lives under one key. Read the whole blob, write the
// whole blob. No schema, no per-field keys.
const STATE_KEY = 'system:state';

// Lazily construct the client so `next build` (which imports this module) never
// requires the env vars to be present — they're only needed at request time.
let client;
function redis() {
  if (client) return client;

  // Redis.fromEnv() reads UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    client = Redis.fromEnv();
  } else if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    // The Vercel Upstash Marketplace integration may inject KV_*-prefixed names.
    client = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    });
  } else {
    throw new Error(
      'Upstash Redis env vars missing. Set UPSTASH_REDIS_REST_URL + ' +
        'UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL + KV_REST_API_TOKEN.'
    );
  }
  return client;
}

// Returns the parsed state object, or {} if the key has never been written.
// @upstash/redis deserializes JSON automatically, so `get` yields an object.
export async function getState() {
  const value = await redis().get(STATE_KEY);
  return value ?? {};
}

// Overwrites the key with the full object. @upstash/redis serializes to JSON.
export async function setState(obj) {
  await redis().set(STATE_KEY, obj);
}

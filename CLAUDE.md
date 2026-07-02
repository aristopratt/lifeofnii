# THE SYSTEM — project context

A private, single-login health tracker for one person. Solo-Leveling "System"
aesthetic. The UI is already designed and finished. This project wraps it with
real server-side auth and durable persistence, then deploys to Vercel.

## Starting point

The repo currently contains ONLY:

```
public/index.html    # the dashboard — finished, environment-aware
public/login.html    # the server login page — finished
CLAUDE.md            # this file
```

Everything else (Next.js scaffold, API routes, middleware, store, config) does
not exist yet and is yours to build.

## Golden rules (do not violate)

- **`public/index.html` and `public/login.html` are the source of truth for the
  UI. Do NOT rewrite, restyle, or refactor them.** `index.html` is already
  environment-aware: it uses browser storage when opened standalone and calls
  `/api/state` + `/api/login` + `/api/logout` when deployed. Your job is to make
  those endpoints exist and behave. Only edit the HTML if I explicitly ask.
- **No database, no schema, no ORM.** All app state is ONE JSON object stored
  under a single key, `system:state`. Read the whole blob, return it; write the
  whole blob on update.
- **One login.** Credentials are env vars, checked server-side. The browser must
  never receive the password.
- **`@vercel/kv` is DEPRECATED and Vercel KV no longer exists — do not use it.**
- Keep it minimal. No auth libraries, no state managers, no UI frameworks. If a
  dependency isn't strictly required, don't add it.

## Stack

- Next.js 15 (App Router, JavaScript — not TypeScript unless I ask)
- `@upstash/redis` for persistence (via the Vercel Marketplace Upstash integration)
- Node 20 LTS
- Deploy target: Vercel

## File layout (target)

```
public/
  index.html          # given — treat as fixed
  login.html          # given — treat as fixed
lib/
  store.js            # getState() / setState(obj), backed by Upstash
app/api/
  login/route.js      # POST: validate APP_EMAIL/APP_PASSWORD, set signed cookie
  logout/route.js     # POST: clear cookie
  state/route.js      # GET/PUT the JSON blob; cookie-guarded; uses lib/store.js
middleware.js         # redirect unauthenticated requests to /login.html
package.json
```

## Persistence contract (lib/store.js)

- Whole state lives under Redis key `system:state`.
- `getState()` -> returns the parsed object, or `{}` if the key is unset.
- `setState(obj)` -> overwrites the key with the full object.
- `@upstash/redis` serializes/deserializes JSON automatically (`redis.get`/`set`).
- Build the client with `Redis.fromEnv()` if the injected env var names match
  (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`); otherwise construct it
  explicitly from whatever names the Vercel Upstash integration actually injects
  (it may use `KV_REST_API_URL` / `KV_REST_API_TOKEN`). Confirm the real names
  before wiring — don't guess.
- Keep all Redis usage inside `lib/store.js` so the backend is swappable.

## Auth contract

- Cookie `sov`, value = `HMAC-SHA256(AUTH_SECRET, APP_EMAIL.toLowerCase())`,
  set `httpOnly`, `secure`, `sameSite=lax`, 1-year maxAge, `path=/`.
- `/api/login` (POST `{email, password}`): compare against env vars; on success
  set the cookie and return `{ ok: true }`; on failure return `{ error }` + 401
  and set no cookie.
- `/api/logout` (POST): clear the cookie.
- `/api/state`: on both GET and PUT, recompute the expected HMAC and
  `crypto.timingSafeEqual`-compare it against the `sov` cookie; 401 if it fails.
  GET returns `getState()`; PUT validates JSON and calls `setState(body)`.
- `middleware.js` checks cookie *presence* only (fast shell gate). Real
  verification lives in `/api/state`. Public paths: `/login.html`, `/api/login`,
  `/api/logout`, and Next internals/static assets.
- Next 15 `cookies()` is async — `await` it in route handlers.

## Env vars

| Name              | Purpose                                             |
|-------------------|-----------------------------------------------------|
| `APP_EMAIL`       | the one email allowed to sign in                    |
| `APP_PASSWORD`    | the password                                        |
| `AUTH_SECRET`     | random string signing the cookie (`openssl rand -hex 32`) |
| Upstash `*_URL` / `*_TOKEN` | injected automatically when you add the Upstash Marketplace integration |

## Definition of done

1. `npm run build` passes clean.
2. `npm run dev` -> visiting `/` with no cookie redirects to `/login.html`.
3. Correct email + password logs in and lands on the dashboard.
4. Edit a day, then hard-refresh -> the change persists (Redis round-trips).
5. Open an incognito window, log in -> it sees the SAME data (proves server-side,
   not browser storage).
6. Wrong credentials show an inline error and never set a cookie.
7. Sign out clears the cookie and returns to login.

## How I want you to work

Small, verifiable steps: scaffold and confirm `npm run build` passes, then build
`lib/store.js`, then one route at a time, running the build after each. Commit
incrementally with clear messages. Don't gold-plate — hit the definition of done
and stop. When finished, give me the exact Vercel steps: add the Upstash
integration, set the three auth env vars, deploy, and verify.

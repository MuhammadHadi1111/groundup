# GroundUp accounts worker

Small server for GroundUp accounts. It runs on Cloudflare Workers and keeps data in Cloudflare D1, which is a small SQL database. No npm packages.

## How the pieces fit

- `index.js` is the worker. It handles sign up, log in, log out, the user and progress.
- `schema.sql` makes the three tables: `users`, `sessions` and `progress`.
- `test.mjs` checks the worker on your computer with Node.js.
- The site (`assets/js/auth.js`) calls the worker when `assets/js/config.js` has an `apiUrl`. When `apiUrl` is empty, accounts stay on the device only.

Passwords are never stored as typed. Each password is hashed with PBKDF2-SHA256 (100000 rounds and a random salt). A session token is 32 random bytes. The database keeps only the SHA-256 hash of the token. A session lasts 30 days.

## Files

```
worker/index.js    The worker code. Paste this in the Cloudflare editor.
worker/schema.sql  The database tables. Run this once in D1.
worker/test.mjs    The test. Run: node worker/test.mjs
worker/README.md   This file.
```

## What the worker answers

All answers are JSON. The base address is your worker address, for example `https://groundup-api.muhammadfha86.workers.dev`.

| Method | Path | Needs token | Body | Good answer |
| --- | --- | --- | --- | --- |
| POST | `/auth/signup` | No | `{name, email, password}` | 201 `{token, user}` |
| POST | `/auth/login` | No | `{email, password}` | 200 `{token, user}` |
| POST | `/auth/logout` | Yes | none | 200 `{ok:true}` |
| GET | `/auth/user` | Yes | none | 200 `{user}` |
| GET | `/progress` | Yes | none | 200 `{progress:[{key, value, updated_at}]}` |
| PUT | `/progress` | Yes | `{key, value}` | 200 `{ok:true, key, updated_at}` |

The token goes in the header `Authorization: Bearer <token>`. The `user` object is `{id, name, email}`.

Other answers:

- 400 bad JSON or bad input
- 401 `not_signed_in` or `wrong_credentials`
- 404 unknown path
- 409 `email_taken`
- 413 body bigger than 8 KB
- 500 something went wrong on the server

Limits: name 1 to 40 characters, password 8 to 100 characters, key 1 to 60 characters, value up to 4000 characters, body up to 8 KB.

CORS allows the site origin `https://muhammadhadi1111.github.io` and `http://localhost:3000`.

## Steps for the owner (Cloudflare dashboard)

1. Open your Cloudflare dashboard.
2. Go to **Storage & Databases**, then **D1**, then **Create database**. Use the name `groundup-db`.
3. Open the new database, open the **Console** tab, paste all of `worker/schema.sql`, then click **Execute**.
4. Go to **Workers & Pages**, then **Create**, then **Create Worker**. Use the name `groundup-api`. Deploy it.
5. Click **Edit code**, delete the sample code, paste all of `worker/index.js`, then click **Deploy**.
6. In the worker, open **Settings**, then **Bindings**, then **Add** and pick **D1 database**. Use the variable name `DB` and pick the database `groundup-db`. Save and deploy again.
7. Copy the worker address. It looks like `https://groundup-api.<your-name>.workers.dev`.
8. Open `assets/js/config.js` in this repo and put the address in `apiUrl`. Commit and push.
9. Test with curl below, or make an account on the site.

The binding name must be `DB`. The worker reads `env.DB`.

## Run the test on your computer

From the repo root:

```bash
node worker/test.mjs
```

It uses a small in-memory stand-in for the database. Nothing is sent to Cloudflare.

## Test with curl after deploy

```bash
API="https://groundup-api.muhammadfha86.workers.dev"

# Sign up
curl -s -X POST "$API/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"secretpass1"}'

# Log in
curl -s -X POST "$API/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"secretpass1"}'

# Use the token from the answer above
TOKEN="paste-the-token-here"

# Read the user
curl -s "$API/auth/user" -H "Authorization: Bearer $TOKEN"

# Save progress
curl -s -X PUT "$API/progress" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"key":"hardware/led","value":"done"}'

# Read progress
curl -s "$API/progress" -H "Authorization: Bearer $TOKEN"

# Log out
curl -s -X POST "$API/auth/logout" -H "Authorization: Bearer $TOKEN"
```

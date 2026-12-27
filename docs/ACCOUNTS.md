# Real accounts with Cloudflare

GroundUp works now with accounts saved on the device. To make accounts that work on any phone or computer, use a small Cloudflare Worker and a Cloudflare D1 database. Both are free for a small site.

The worker code is in the `worker/` folder. Read [worker/README.md](../worker/README.md) for the full steps.

## Short steps

1. In the Cloudflare dashboard, go to **Storage & Databases**, then **D1**, then **Create database**. Use the name `groundup-db`.
2. Open the database **Console**, paste `worker/schema.sql`, then **Execute**.
3. Go to **Workers & Pages**, then **Create**, then **Create Worker**. Use the name `groundup-api`.
4. Click **Edit code**, paste `worker/index.js`, then **Deploy**.
5. In the worker, open **Settings**, **Bindings**, **Add**, **D1 database**. Use the variable name `DB` and pick `groundup-db`. Deploy again.
6. Open `assets/js/config.js` and put your worker address in `apiUrl`:

   ```js
   window.GROUNDUP_CONFIG = {
     apiUrl: "https://groundup-api.muhammadfha86.workers.dev"
   };
   ```

7. Commit and push. Real accounts now work on all devices.

Files in `worker/` are for the server only. GitHub Pages does not need them.

## What the code does

`assets/js/auth.js` calls these worker endpoints with `fetch`:

| Action | Endpoint |
| --- | --- |
| Sign up | `POST /auth/signup` |
| Log in | `POST /auth/login` |
| Log out | `POST /auth/logout` |
| Read the user | `GET /auth/user` |
| Save progress | `PUT /progress` |
| Read progress | `GET /progress` |

The worker sends back a session token. The site saves only the token and the name and email in `localStorage`, under `groundup_token` and `groundup_user`. The worker stores only a hash of each password and a hash of each token.

On page load, the home page checks the token with the worker. If the worker says the session is not valid (401), the site removes the saved session. If there is no internet, the site keeps the saved session, so the page still opens offline.

Old device-only accounts are removed from the browser when real accounts are on. People make a new account once.

## If `apiUrl` is empty

The site uses local mode. Accounts stay in this browser. The home page shows a short note about it, so nobody is misled.

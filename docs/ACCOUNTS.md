# Real accounts with Supabase

GroundUp works now with accounts saved on the device. To make accounts that work on any phone or computer, use Supabase. It is free for small sites.

## Steps

1. Open https://supabase.com and make a free account.
2. Click **New project**. Pick a name, a password for the database, and the region near you. Wait about two minutes.
3. Open **Project Settings**, then **API**.
4. Copy **Project URL** and the **anon public** key.
5. Open `assets/js/config.js` in this repo. Paste the two values:

   ```js
   window.GROUNDUP_CONFIG = {
     supabaseUrl: "https://abcdefgh.supabase.co",
     supabaseKey: "eyJhbGciOi..."
   };
   ```

6. Open **Authentication**, then **Sign In / Providers**, then **Email**. Turn **Confirm email** off, so a new person can sign up and start at once.
7. Save the file and push it. Accounts now work on all devices.

The anon key is safe to show in the browser. It is made for public pages. Never put the **service_role** key in this repo.

## What the code does

`assets/js/auth.js` calls these Supabase endpoints with `fetch`:

| Action | Endpoint |
| --- | --- |
| Sign up | `POST /auth/v1/signup` |
| Log in | `POST /auth/v1/token?grant_type=password` |
| Log out | `POST /auth/v1/logout` |
| Read the user | `GET /auth/v1/user` |

The session token is saved in `localStorage`. On page load, the home page checks the token with Supabase.

## If the key is empty

The site uses local mode. Accounts stay in this browser. The home page shows a short note about it, so nobody is misled.

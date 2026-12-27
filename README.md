# GroundUp

Free lessons on hardware and software for complete beginners.

This is the first version: a landing page, real accounts and the first four lessons.

## Pages

| File | What it does |
| --- | --- |
| `index.html` | Landing page with the sign up button |
| `signup.html` | Make an account (name, email, password) |
| `login.html` | Log in |
| `home.html` | Your page after login, with a Lessons link and topic cards |
| `lessons.html` | List of lessons, each with a Done mark when finished |
| `lesson.html` | One lesson: short text, a Try it line, a quick check and Mark as done |

## Run it on your computer

No build step. No packages. Open a small web server in this folder:

```bash
python3 -m http.server 3000
```

Then open http://localhost:3000.

Open the files with a server, not with a double click. Accounts and page links need a server.

## Accounts

Accounts work in two modes. Both modes hide the details behind one small file: `assets/js/auth.js`.

**Local mode (on by default).** The account is saved in this browser only, on this device. It is a first version, not a shared account. If the browser data is cleared, the account is gone.

**Cloud mode (real accounts).** A small Cloudflare Worker in the `worker/` folder runs the accounts. It uses a Cloudflare D1 database and no npm packages. Put your worker address in `assets/js/config.js`:

```js
window.GROUNDUP_CONFIG = {
  apiUrl: "https://groundup-api.muhammadfha86.workers.dev"
};
```

Read [worker/README.md](worker/README.md) or [docs/ACCOUNTS.md](docs/ACCOUNTS.md) for the steps.

## Lessons and progress

Lesson text is in `assets/js/lessons-data.js`. It is a plain list, so a new lesson is a new entry in that file.

When you are signed in, a finished lesson is saved in the worker with `PUT /progress`, key `lesson-<id>` and value `done`. When you are signed out or offline, progress stays on the device in localStorage under `groundup_done_local`. Saved device progress goes to the account the next time the page loads online.

## Files

```
assets/css/style.css   All styles. Dark theme, mobile first.
assets/css/lessons.css Lesson list and lesson page styles.
assets/js/config.js    Server address. Empty means local mode.
assets/js/auth.js      Sign up, log in, log out, session.
assets/js/forms.js     Connects the forms to auth.js.
assets/js/home.js      Home page greeting and log out.
assets/js/landing.js   Changes the landing button when logged in.
assets/js/lessons-data.js  The four lessons: text, Try it, quick check.
assets/js/progress.js  Lesson progress: worker when signed in, device otherwise.
assets/js/lessons.js   Lessons list page.
assets/js/lesson.js    One lesson page.
sw.js                  Service worker. Opens the site with no internet.
worker/index.js        Accounts server for Cloudflare Workers.
worker/schema.sql      Database tables for Cloudflare D1.
worker/test.mjs        Small test for the worker.
worker/test-pages.mjs  Small test for the lessons data and lesson progress.
docs/ACCOUNTS.md       How to turn on real cloud accounts.
```

## Hosting

The site is plain HTML, CSS and JavaScript, so GitHub Pages can host it for free.
Push the files to a public repo, then turn on Pages: Settings, Pages, Source: Deploy from a branch, Branch: main, folder / (root).

## Next steps

1. More hardware and software lessons, in simple English.
2. A parts list grouped by level.
3. Projects, from a blinking LED to a weather station.
4. A code editor that runs in the browser.

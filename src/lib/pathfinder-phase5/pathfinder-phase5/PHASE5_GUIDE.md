# PathFinder · Phase 5 Guide (Windows)

Goal: real login, progress saved online, secure admin, videos for every student. 100% free.

Follow the parts in order. Tick each box as you go.

---

## Part A — Laptop setup

- [ ] Install **Node.js LTS** from nodejs.org (keep default options).
- [ ] Install **Git** from git-scm.com (keep default options).
- [ ] Install **VS Code** from code.visualstudio.com.
- [ ] Restart the laptop once (so Windows picks up Node and Git).

**Clone your private repo**

1. Open VS Code → press `Ctrl + Shift + P` → type `Git: Clone` → **Clone from GitHub**.
2. Sign in to GitHub in the browser window that opens.
3. Pick `elijaharasavilli/pathfinder-students` → choose a folder (e.g. Documents) → **Open**.

**Run it**

Open **Terminal → New Terminal** in VS Code and run:

```bash
npm install
npm run dev
```

Open the `http://localhost:XXXX` link it prints. PathFinder is running on your laptop. 🎉

> **Windows error "running scripts is disabled on this system"?**
> Run this once in the same terminal, type `Y`, then try again:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

---

## Part B — Create Firebase (free Spark plan, no card)

1. Go to **console.firebase.google.com** → **Create a project** → name it `pathfinder-students`.
2. Google Analytics: **turn it off** (simpler) → **Create project**.
3. ⚠️ Never click "Upgrade" or add a card. The free **Spark** plan is all we need.

**Register the web app**

4. On the project home, click the **`</>` (Web)** icon → nickname `pathfinder-web`.
   Leave "Firebase Hosting" **unchecked** → **Register app**.
5. You'll see a `firebaseConfig = { ... }` block. **Keep this tab open** (you need it in Part C).

**Turn on login**

6. Left menu → **Build → Authentication → Get started**.
7. **Sign-in method** tab → enable **Google** (choose your email as support email) → Save.
8. Enable **Email/Password** (only the first toggle) → Save.
9. **Settings** tab → **Authorized domains** → **Add domain** → `pathfinder-students.lovable.app`
   (`localhost` is already there for testing on your laptop.)

**Create the database**

10. Left menu → **Build → Firestore Database → Create database**.
11. Location: **asia-south1 (Mumbai)** — closest to your students. ⚠️ This can't be changed later.
12. Start in **production mode** → **Create**.
13. Open the **Rules** tab → delete everything → paste the contents of `firestore.rules` from this kit → **Publish**.

---

## Part C — Add the kit to your project

1. In the VS Code terminal (stop the app first with `Ctrl + C`):

   ```bash
   npm install firebase
   ```

2. Copy these 5 files from this kit into your project's `src/lib/` folder:
   `firebase.ts`, `auth.ts`, `cloudSync.ts`, `videosCloud.ts`, `adminCloud.ts`
3. Copy `firestore.rules` into the project's main folder (next to `package.json`). This keeps a copy in GitHub.
4. Open `src/lib/firebase.ts` and replace the `PASTE_...` values with your config from Part B step 5.
5. Run `npm run dev` again. Nothing changes on screen yet; that's expected.
   If the terminal shows errors, send me a screenshot.

---

## Part D — Send me these files (so I can wire everything exactly)

Your app's code was written by Lovable, so I need to see how it stores data before connecting Firebase.
Open each file in VS Code, copy all of it, and paste it to me (one or two per message is fine):

1. `src/lib/storage.ts`
2. The app store file (search the project for `app-store`)
3. The **signup** route/page file (search for `Let's start`)
4. The **root** route/layout file (usually `src/routes/__root.tsx`)
5. `src/lib/admin.ts`
6. The **admin** route file (search for `Temporary. Firebase admin login`)

Tip: in VS Code, press `Ctrl + Shift + F` to search text across the whole project.

With these, I'll give you exact edits for:

- ✅ Sign up / sign in with Google and email (+ "Forgot password")
- ✅ Progress saved online and restored on any device
- ✅ **Open straight to Home** for returning students (your friend's request)
- ✅ Existing on-device progress uploaded automatically on first login (nobody loses data)
- ✅ Real admin login (only your Google account) with real students
- ✅ Videos you add appear for every student

---

## Part E — Make yourself admin (after login works)

1. Open the app and sign in with your Google account once.
2. Firebase console → **Authentication → Users** → copy your **User UID**.
3. **Firestore Database → Data → Start collection** → Collection ID: `admins`.
4. Document ID: **paste your UID** → add a field `role` (string) = `owner` → **Save**.

Only accounts in `admins` can open the admin page or edit videos. Students can't add themselves.

---

## Part F — Save and publish your changes

In the VS Code terminal:

```bash
git add .
git commit -m "Phase 5: Firebase login and cloud sync"
git push
```

Lovable picks up the changes from GitHub automatically. Then in Lovable: **Publish → Update**.
(Publishing doesn't use build credits.)

---

## How the data is organised (for interviews)

```text
users/{uid}                 ← small summary: name, roles, progress %, streak, last active
users/{uid}/private/state   ← the student's full progress (one document)
content/videos              ← all curated YouTube videos, shared by everyone
admins/{uid}                ← who is allowed into the admin page
```

**Why it stays free:** saves are batched (many taps → one write every few seconds),
the summary is only rewritten when it changes, videos load in a single read, and the admin
list costs one read per student. A student's normal day uses roughly 10–30 writes,
far below the 20,000 free writes per day.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `auth/unauthorized-domain` | Add the domain in Authentication → Settings → Authorized domains |
| Google popup closes instantly on phone | Try again; if blocked, the app switches to redirect login automatically |
| `Missing or insufficient permissions` | Rules not published, or you're not signed in. Re-check Part B step 13 |
| `npm` not recognised | Restart VS Code (or the laptop) after installing Node.js |
| Changes don't appear on the live link | `git push`, then Lovable → Publish → Update, then open the link with `?sw=off` once |

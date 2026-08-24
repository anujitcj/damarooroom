# Damaroo Room — Setup Guide

This is a small private site for you and Sathvik: pick your name, then use the
Home timeline (20 episodes), Core Structure (Theme / Structure, each with chat
+ sketch pad), and Raw Dump (bigger chat). All messages and drawings sync live
between you two.

It's plain HTML/CSS/JS, so it hosts for free on GitHub Pages. The "server" for
storing data is **Firebase Firestore** (Google's free database), not Google
Drive — see "Why not Google Drive" below.

## Files
- `index.html` — name picker
- `home.html` — episode timeline
- `core-structure.html` — Theme / Structure tiles
- `room.html` — the actual chat + sketch pad (reused for every episode, Theme, Structure, and Raw Dump)
- `style.css` — all styling
- `app.js` — chat + sketch pad logic
- `firebase-config.js` — **you edit this one file** with your own keys

## Part 1 — Create the free database (Firebase)

1. Go to https://console.firebase.google.com and sign in with any Google account.
2. Click **Add project**, name it something like `damaroo-room`, and finish the wizard (you can turn off Google Analytics, you don't need it).
3. In the left sidebar, click **Build → Firestore Database**.
4. Click **Create database** → choose **Start in test mode** → pick any location close to India → Enable.
   - Test mode means anyone with the link can read/write for 30 days. Step 6 below replaces this with a simple permanent rule.
5. In the left sidebar, click the gear icon → **Project settings**. Scroll to "Your apps" → click the **</> (web)** icon → give it a nickname → **Register app**.
6. Firebase will show you a `firebaseConfig` object. Copy it.
7. Open `firebase-config.js` in this folder and paste your values in, replacing the placeholder text (keep the quotes).
8. Back in Firestore, go to the **Rules** tab and replace the contents with this, then click **Publish**:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /rooms/{roomId}/{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```
   This keeps it open only to whoever has your site's link (there's no login system here, so treat the link itself as the password — don't post it publicly).

## Part 2 — Put it on GitHub Pages

1. Go to https://github.com and create a new **public** repository, e.g. `damaroo-room`.
2. Upload all the files in this folder (`index.html`, `home.html`, `core-structure.html`, `room.html`, `style.css`, `app.js`, `firebase-config.js`) into the root of that repo — drag and drop them on the GitHub "Add file → Upload files" page, then Commit.
3. In the repo, go to **Settings → Pages**.
4. Under "Build and deployment", set **Source: Deploy from a branch**, **Branch: main / (root)** → Save.
5. Wait about a minute, then refresh — GitHub will show you a live URL like:
   `https://yourusername.github.io/damaroo-room/`
6. Send that link to Sathvik. Each of you opens it, taps your name once, and you're both in the same shared space from then on (your name is remembered on your own device).

## Why not Google Drive?

Google Drive is built for storing files, not for two people typing into the
same live chat. To use it you'd need to build OAuth login for each of you,
handle file locking so you don't overwrite each other's edits, and poll the
file constantly to see new messages — a lot of moving parts for something
this simple, and it wouldn't feel like a chat box.

Firestore is built for exactly this: it's free at this scale, requires no
login system, and updates both of your screens instantly when either of you
types or draws. That's why the site above uses it instead.

## Notes / limits
- Free Firestore tier is generous (50k reads / 20k writes per day) — miles more than two people chatting will ever use.
- The sketch pad saves as an image snapshot ~0.4s after you lift your finger/mouse, so it may feel slightly delayed rather than showing live strokes — that keeps it simple and cheap on data.
- If Sathvik doesn't have a Google account for Firebase, you don't need one for him — only you (the site owner) need a Firebase account. He just opens the link.

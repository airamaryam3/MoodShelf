# ANSWERS.md

## 1. How to run

```bash
# Terminal 1
cd Backend
npm install
# put your password in .env file (see README)
npm run dev

# Terminal 2
cd Frontend/moodshelf-client
npm install
npm start
```

Open http://localhost:3000 — no API key needed.

---

## 2. Stack choice

I went with React, Express, and PostgreSQL because I already know them and they fit the task well. React handles the state properly — mood selection, genre filter, favorites syncing across pages, modal open/close. Doing that in vanilla JS would get messy fast. Express is simple and doesn't get in the way. PostgreSQL for favorites and history because it's relational data and I'm comfortable with it.

A worse choice would be a single HTML file with fetch calls and global variables. It would work for basic search but once favorites need to stay in sync across three pages it falls apart. GraphQL would also be a bad choice here — five endpoints don't need it.

---

## 3. One real edge case

Open Library's description field is inconsistent — sometimes it returns a plain string, sometimes an object like `{ value: "..." }`.

In `Backend/index.js`, in the `/api/books/detail` route:

```js
let description = null;
if (data.description) {
  description = typeof data.description === 'string'
    ? data.description
    : data.description.value || null;
}
```

Without this, books with the object format would show `[object Object]` on screen instead of the actual description. I found this while testing and had to come back and fix it.

---

## 4. AI usage

I used Claude  while building this.

**moods.js**  asked it to suggest search terms per mood. Used it as a starting point then changed the "anxious" mood queries. It suggested "self-help" and "motivation" which feel wrong for someone anxious. I changed them to "calm", "mindfulness", "cozy", "peaceful" — that's what someone anxious actually wants to read.

**index.css** i used it for styling

 **PostgreSQL ON CONFLICT syntax** in the favorites route — forgot the exact syntax, asked it, used it directly.

The mood card change was mine — the AI version felt flat, the filled background version feels more interactive.

---

## 5. Honest gap

The mood matching isn't very accurate. I'm mapping moods to keyword queries so results depend on whether those keywords appear in book metadata — not whether the book actually fits the mood. Happy can return a book that just has the word joy somewhere in its data.
I'd also make the history page actually useful — right now it shows past searches but you can't click one to re-run it. That would take an hour to add.
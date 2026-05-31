# MoodShelf

A web app that recommends books based on your mood. Pick how you're feeling, filter by genre, and get real book results from Open Library. You can save favorites and your search history is tracked automatically.

No API key needed — Open Library is free.

---

## Requirements

- Node.js v18+
- PostgreSQL

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/airamaryam3/MoodShelf.git
cd MoodShelf
```

### 2. Create the database

```bash
psql -U postgres
CREATE DATABASE moodshelf;
\q
```

### 3. Backend

```bash
cd Backend
npm install
```

Create a `.env` file inside `Backend/`:

```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=moodshelf
DB_USER=postgres
DB_PASSWORD=yourpassword
```

```bash
npm run dev
```

### 4. Frontend

Open a second terminal:

```bash
cd Frontend/moodshelf-client
npm install
npm start
```

Go to http://localhost:3000
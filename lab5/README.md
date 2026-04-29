# Lab 2 — Frontend SPA

Single-page application that connects to the **Lab 5** backend API.

## How to Run

1. **Start the Lab 5 backend first:**
   ```bash
   cd ../lab5
   npm install
   npm run dev
   ```
   Wait until you see: `✅ Lab 5 API running → http://localhost:4000`

2. **Open the frontend:**  
   Open `lab2/index.html` in your browser  
   *(or use VS Code Live Server — right-click → Open with Live Server)*

3. **Check the connection:**  
   On the home page, click **"🔌 Check API connection"** — it should show green.

## How They Connect

```
lab2/index.html  (browser)
      │
      │  fetch('http://localhost:4000/users')
      ▼
lab5/src/server.ts  (Node.js on port 4000)
      │
      ▼
MySQL → typescript_crud_api database
```

`script.js` uses a single `API_BASE` constant:
```js
const API_BASE = 'http://localhost:4000';
```
If you change the backend port in `lab5/src/server.ts`, update this value too.

## Folder Structure

```
lab2/
├── index.html   ← All pages (SPA with hash routing)
├── style.css    ← Light theme, Fraunces + DM Sans
└── script.js    ← All logic; fetch() calls to Lab 5 API
```

## Pages & Routes

| Hash         | Page              | Access        |
|-------------|-------------------|---------------|
| `#/`        | Home              | Public        |
| `#/register`| Register          | Public        |
| `#/login`   | Login             | Public        |
| `#/profile` | My Profile        | Logged in     |
| `#/users`   | Users CRUD table  | Admin only    |

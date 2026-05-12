# Frontend — how to run (start to end)

This guide takes you from nothing running to the Next.js app open in your browser.

## What you need

- **Node.js** (LTS is best — for example **20.x**). Check with:

  ```bash
  node -v
  npm -v
  ```

  `npm` is installed together with Node; you use it to install packages and run scripts.

---

## First time on this computer

Do these once per machine (or after deleting `node_modules`).

### 1. Go to the frontend folder

From the **root** of this project (the folder that contains `frontend/`):

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

This reads `package.json` and downloads everything into `node_modules`. It can take a minute the first time.

### 3. Start the development server

```bash
npm run dev
```

This runs **Next.js** in development mode: fast refresh when you edit files, helpful error pages, and so on.

You should see output that includes **Local:** `http://localhost:3000` (or the same idea with port **3000**).

### 4. Open the app

In your browser go to:

**[http://localhost:3000](http://localhost:3000)**

You should see the app’s home page.

### 5. Stop the server

In the terminal where `npm run dev` is running, press **Ctrl+C**.

---

## Next times you run (same computer, `node_modules` still there)

1. `cd frontend`
2. `npm run dev`

You do **not** need `npm install` again unless you pulled new changes to `package.json` / lockfile or deleted `node_modules`.

After updates to dependencies:

```bash
npm install
```

---

## Other commands (optional)

- **`npm run build`** — builds the app for production (output goes into the `.next` folder).
- **`npm run start`** — runs that production build. Run **`build`** once before this.
- **`npm run lint`** — checks the code with the project’s lint rules.

To test a production build on your machine: run **`npm run build`**, then **`npm run start`** (stop **`dev`** first if it is running).

---

## If something fails

- **`npm: command not found`** — install Node.js from [https://nodejs.org](https://nodejs.org) and open a new terminal.
- **`Cannot find module` or odd install errors** — try deleting `node_modules` and the lockfile is usually kept; then run `npm install` again:

  ```bash
  rm -rf node_modules
  npm install
  ```

- **Port 3000 already in use** — another program (sometimes an old `next dev`) is using that port. Stop that process, or tell Next to use another port:

  ```bash
  npm run dev -- -p 3001
  ```

  Then open [http://localhost:3001](http://localhost:3001).

---

## Using a different package manager

This repo’s lockfile is for **npm** (`package-lock.json`). If you use **pnpm** or **yarn** consistently in your team, you can use `pnpm install` / `pnpm dev` or `yarn` / `yarn dev` instead — but stick to one manager per clone so the lockfile stays consistent.

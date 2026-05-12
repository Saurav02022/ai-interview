# Backend — how to run (start to end)

This guide takes you from nothing running to the API server up on your machine.

## What you need

- **Python 3.10+** (check with `python3 --version`). Use `python3` if `python` is not found.

---

## First time on this computer

Do these once per machine (or after deleting the `venv` folder).

### 1. Open a terminal and go to the backend folder

From the **root** of this project (the folder that contains `backend/`):

```bash
cd backend
```

### 2. Create a virtual environment

```bash
python3 -m venv venv
```

This makes a `venv` folder with its own Python and packages so this project does not clash with others.

### 3. Turn the virtual environment on

**macOS / Linux:**

```bash
source venv/bin/activate
```

**Windows (Command Prompt):**

```cmd
venv\Scripts\activate.bat
```

**Windows (PowerShell):**

```powershell
venv\Scripts\Activate.ps1
```

You should see `(venv)` at the start of the line in the terminal. All `pip` and `python` commands below use this environment.

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

This installs FastAPI, Uvicorn, and everything else listed in that file.

### 5. Start the server

```bash
uvicorn app.main:app --reload
```

- Loads the FastAPI app from `app/main.py` (the variable named `app`).
- `--reload` restarts the server when you change code (good for development).

You should see log lines ending with something like `Uvicorn running on http://127.0.0.1:8000`.

### 6. Check that it works

- In the **browser**: open [http://127.0.0.1:8000](http://127.0.0.1:8000) — you should see a JSON message that the backend is running.
- **Health check**: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- **API docs** (optional): [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

Or in the terminal:

```bash
curl http://127.0.0.1:8000/
curl http://127.0.0.1:8000/health
```

### 7. Stop the server

In the terminal where Uvicorn is running, press **Ctrl+C**.

To leave the virtual environment (optional):

```bash
deactivate
```

---

## Next times you run (same computer, `venv` still there)

1. `cd backend`
2. Activate the venv (same `source` / `venv\Scripts\...` as above).
3. `uvicorn app.main:app --reload`

You do **not** need to create `venv` or `pip install` again unless you changed `requirements.txt` or removed `venv`.

If dependencies changed:

```bash
pip install -r requirements.txt
```

---

## If something fails

- **`command not found: uvicorn`** — venv is not active, or install step was skipped. Activate `venv` and run `pip install -r requirements.txt` again.
- **Port already in use** — another program is using port `8000`. Stop that program, or run on another port, for example:

  ```bash
  uvicorn app.main:app --reload --port 8001
  ```

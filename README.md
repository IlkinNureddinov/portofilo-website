# nuraddinov.cloud — Personal Portfolio

Full-stack personal portfolio with:
- React + Vite + Tailwind CSS frontend
- Node.js + Express backend
- SQLite database with automatic schema initialization and seed data
- Session-based admin authentication
- Admin dashboard for editing profile, projects, experience, skills, certifications and education
- Contact form with messages stored in the database
- CV upload endpoint
- Responsive dark navy / electric blue design

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- Windows, macOS or Linux

## 1. Install

Open a terminal in the project root:

```bash
cd backend
copy .env.example .env
npm install
```

**Windows PowerShell note:** if `npm` fails with "running scripts is disabled on this system", run once:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

or use `npm.cmd` instead of `npm`, or use Command Prompt (cmd).

On macOS/Linux use `cp .env.example .env`.

Edit `backend/.env` and set a long random `SESSION_SECRET` and your admin credentials.

Then:

```bash
npm run dev
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

Backend runs on http://localhost:5000.

## 2. First admin login

Default seed admin:
- Username: `admin`
- Password: `ChangeMe123!`

Change `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `backend/.env` before the first start.
The first run creates the admin account only if no admin exists. Do not deploy with the default password.

Admin panel: http://localhost:5173/admin

## 3. What can be edited?

The admin dashboard supports create, edit and delete for:
- Projects
- Experience
- Skills
- Certifications
- Education

The Profile tab edits the hero/about profile information.
Messages tab displays contact form submissions.
CV tab allows uploading a PDF CV. The public Download CV link uses the uploaded file.

## 4. Configure personal links and details

Edit the Profile section in the admin dashboard after logging in. Also review:
- `frontend/index.html` — title, description and social preview defaults
- `backend/.env` — allowed frontend origin and session settings
- `backend/src/seed.js` — initial public portfolio content

The initial content is based on the CV details provided for this project. Review dates, titles and descriptions before publishing.

## 5. Production notes

This project is ready for local development. Before public production deployment:
1. Set `NODE_ENV=production`.
2. Set `SESSION_SECURE=true` when served over HTTPS.
3. Set `FRONTEND_URL` to `https://nuraddinov.cloud`.
4. Use a strong unique `SESSION_SECRET`.
5. Put the app behind Nginx or another reverse proxy with HTTPS.
6. Persist `backend/data/` and `backend/uploads/` in backups.
7. Restrict admin access and keep dependencies updated.

For a single-server deployment, build the frontend with `npm run build` in `frontend` and serve `frontend/dist` from Nginx. Run the backend with a process manager such as systemd or PM2. Configure Nginx to proxy `/api` to port 5000.

## 6. Project structure

```text
nuraddinov-portfolio/
├── backend/
│   ├── data/
│   ├── uploads/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── db.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── lib/
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

## Important
This is a starter portfolio application, not a substitute for a security review. The admin password is seeded once; change it before first launch. Never commit `.env`, database files, uploaded CVs or secrets to Git.

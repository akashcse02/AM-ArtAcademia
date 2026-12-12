# AM ArtAcademia — VS Code দিয়ে চালানোর নিয়ম (বাংলা)

এই ZIP-টি Visual Studio Code-এ সরাসরি খোলার জন্য প্রস্তুত করা হয়েছে। Root folder-এ `AM-ArtAcademia.code-workspace` এবং `.vscode`-এর Tasks, Launch ও recommended extensions রাখা আছে।

## ১) প্রয়োজনীয় সফটওয়্যার

- **Visual Studio Code** (সাম্প্রতিক Stable version)
- **Node.js 22 LTS বা নতুন** এবং npm 10+
- **MongoDB**: Local MongoDB service অথবা MongoDB Atlas connection
- Optional: Docker Desktop (MongoDB/Redis container হিসেবে চালাতে চাইলে)

## ২) VS Code-এ প্রজেক্ট খোলা

1. ZIP Extract করো।
2. Extract হওয়া `AM-ArtAcademia` folder-এর ভিতরে যাও।
3. `AM-ArtAcademia.code-workspace`-এ double-click করো। অথবা `OPEN-IN-VSCODE.bat` চালাও।
4. VS Code extension recommendation দেখালে প্রয়োজনীয় extension install করতে পারো।

**খেয়াল রাখবে:** VS Code-এ `frontend` বা `backend` আলাদা করে নয়, সম্পূর্ণ `AM-ArtAcademia` root workspace খুলবে। Root-এ `package.json` আছে—এটাই monorepo root।

## ৩) প্রথমবার Setup

VS Code menu থেকে **Terminal → Run Task...** খুলে:

`AM ArtAcademia: Setup project (first run)`

নির্বাচন করো। এটি:

- `.env.example` থেকে `.env` তৈরি করবে (আগে থেকে থাকলে overwrite করবে না)
- npm workspace dependencies install করবে
- custom SVG icon sprite তৈরি করবে
- shared TypeScript package build করবে

অথবা VS Code terminal-এ root folder থেকে চালাও:

```powershell
npm run setup
```

ইন্টারনেট/ npm registry সংযোগ না থাকলে `npm install` ব্যর্থ হতে পারে। তখন DNS/network ঠিক করে একই command আবার চালাবে।

## ৪) Database প্রস্তুত

MongoDB চালু থাকতে হবে। Local MongoDB হলে `.env`-এর `MONGODB_URI` যাচাই করো:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/artverse
```

Docker Desktop ইনস্টল ও চালু থাকলে VS Code-এর Run Task থেকে `AM ArtAcademia: Start MongoDB + Redis (Docker)` চালাতে পারো। Docker ব্যবহার না করলে আগে থেকে চালু Local MongoDB বা Atlas ব্যবহার করো।

`.env`-এ API, JWT, Cloudinary ও AI settings আছে। Optional provider keys না থাকলে কিছু integration local fallback/disabled অবস্থায় থাকবে। Public deployment-এর আগে অবশ্যই unique production secrets বসাতে হবে।

## ৫) ওয়েবসাইট চালু করা

VS Code → **Terminal → Run Task...** →

`AM ArtAcademia: Start full stack (Web + API)`

অথবা Terminal-এ:

```powershell
npm run dev
```

তারপর browser-এ খোলো:

- Web: `http://localhost:3000`
- API health: `http://localhost:4000/api/v1/health`

Frontend এবং Express API একসঙ্গে চালু হবে। Terminal-এ `Ctrl+C` চাপলে development process বন্ধ হবে।

## ৬) VS Code-এর দরকারি Tasks

`Terminal → Run Task...` থেকে:

| Task | কাজ |
|---|---|
| Setup project (first run) | প্রথমবার install ও প্রস্তুতি |
| Start full stack (Web + API) | Frontend ও Backend চালু |
| Run structural regression tests | Phase 2–6 structural checks |
| TypeScript typecheck | TypeScript semantic checks |
| Production build | Production build |
| Install Playwright Chromium | Browser test-এর Chromium install |
| Run Playwright browser tests | E2E browser tests |
| Run complete CI verification | Full CI sequence |
| Start MongoDB + Redis (Docker) | Docker database services চালু |
| Stop Docker services | Docker services বন্ধ |

Chrome-এ debug করতে app চালু রেখে VS Code-এর **Run and Debug** থেকে `AM ArtAcademia: Open in Chrome` নির্বাচন করো।

## ৭) দরকারি Terminal Commands

```powershell
# Structural checks (npm dependencies ছাড়াও চলে)
npm run test:structural

# Type checking
npm run typecheck

# Production build
npm run build

# Browser test dependencies
npx playwright install chromium

# Browser tests (app/test setup অনুযায়ী)
npm run test:e2e

# Full CI
npm run test:ci
```

## ৮) Common সমস্যার সমাধান

- **`npm is not recognized`:** Node.js LTS install করে VS Code পুরোপুরি বন্ধ করে আবার খোলো।
- **`code is not recognized`:** VS Code-এ File → Open Workspace from File... দিয়ে `AM-ArtAcademia.code-workspace` খোলো।
- **MongoDB connection error:** MongoDB service চালু আছে কি না এবং `.env`-এর `MONGODB_URI` ঠিক কি না দেখো।
- **Port 3000/4000 already in use:** অন্য process বন্ধ করো অথবা port configuration ঠিক করো।
- **`EAI_AGAIN` / npm network error:** DNS/internet/proxy ঠিক করে `npm install` আবার চালাও।
- **Playwright browser missing:** `npx playwright install chromium` চালাও।

## Verification note

ZIP-এর structural regression suite packaging environment-এ চালিয়ে PASS পাওয়া হয়েছে। তবে dependency installation, full Next.js production build, real browser E2E, live MongoDB/Redis integration এবং Docker image build আলাদাভাবে চালাতে হবে। `PHASE-6-REPORT.md`-এ কোন পরীক্ষা সম্পন্ন এবং কোনটি pending তা বিস্তারিত লেখা আছে।

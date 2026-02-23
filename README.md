# FrontalTrack 🇨🇭🇫🇷

**Track telework days for French cross-border workers in Switzerland — AFC compliance made simple.**

## Why FrontalTrack?

Since January 1, 2026, Switzerland and France ratified an amendment to the double taxation convention (CDI). Swiss employers must now:

- **Track** telework days for each employee domiciled in France
- **Calculate** the annual telework rate per employee
- **Declare** this rate to the AFC (Swiss Federal Tax Administration) by January of year N for fiscal year N-1
- **First declaration:** January 2027 for 2026 data

> Key rule: Telework up to **40% of annual working time** (including up to **10 days of temporary missions** outside Switzerland) is still taxed in Switzerland. Above 40%, the excess days are taxed in France.

Without a proper tracking tool, companies risk:
- Accidentally exceeding the 40% threshold (fiscal consequences for employees)
- Being unable to produce the required AFC report in January 2027
- Managing this manually with error-prone spreadsheets

---

## Features

### For HR Managers
- 📊 **Dashboard** — Real-time view of all frontaliers: telework rate, days remaining, status
- 🚨 **Proactive alerts** — Warnings at 30%, 38%, and 40% thresholds
- 📥 **AFC Export** — Download a CSV-compliant report for AFC declaration
- 👥 **Employee management** — Add, invite, and track all cross-border employees
- 📈 **Annual summary** — AFC rate calculation with automatic rules (min/max mission days)

### For Employees (Frontaliers)
- ✅ **Daily check-in** — 10-second mobile-friendly daily location logging
- 📱 **Weekly view** — Log an entire week at once
- 🎯 **Personal gauge** — See your telework rate and days remaining in real-time
- 📅 **Year projection** — Linear projection of end-of-year rate

### Technical
- 🔐 Multi-tenant (one account per company)
- ⚡ Real-time with Supabase
- 📱 Fully responsive (works on mobile for daily check-ins)
- 🔒 Row-Level Security on all tables
- 🏗️ Server-side rendering for fast dashboards

---

## Check-in Types

| Code | Label | AFC Impact |
|------|-------|------------|
| `bureau` | Bureau en Suisse | None (taxed Switzerland) |
| `teletravail` | Télétravail depuis France | Counts toward 40% threshold |
| `mission_hors_suisse` | Mission hors Suisse | Counts (max 10/year in 40% threshold) |
| `conge` | Congé / RTT | Excluded from calculation |
| `maladie` | Maladie / Arrêt | Excluded from calculation |

---

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase account (free tier works)

### Setup

```bash
# Clone the repo
git clone https://github.com/lucasbonmarin/frontaltrack
cd frontaltrack

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run the Supabase migration
# Go to your Supabase dashboard → SQL Editor
# Copy and run supabase/migrations/001_initial_schema.sql

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Deployment (Vercel)

```bash
# 1. Create a Vercel project linked to this repo
# 2. Add environment variables in Vercel dashboard:
#    - NEXT_PUBLIC_SUPABASE_URL
#    - NEXT_PUBLIC_SUPABASE_ANON_KEY
#    - NEXT_PUBLIC_SITE_URL
# 3. Deploy
```

---

## Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Database/Auth:** Supabase (PostgreSQL + Auth)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Utilities:** date-fns, clsx, tailwind-merge
- **Deployment:** Vercel

---

## Database Schema

```
companies
├── id, name, canton, afc_number, owner_id (FK auth.users)

employees
├── id, company_id (FK), user_id (FK), first_name, last_name, email
├── start_date, end_date, total_annual_days

checkins
├── id, employee_id (FK), date, location (enum), notes
├── UNIQUE(employee_id, date)

company_invites
├── id, company_id (FK), email, token, expires_at, accepted_at
```

---

## AFC Calculation Logic

```typescript
// AFC rate = (telework_days + min(mission_days, 10)) / total_annual_days
const daysCountedOutsideCH = teleworkDays + Math.min(missionDays, 10)
const teleworkRate = daysCountedOutsideCH / totalAnnualDays

// Status
if (rate >= 0.40)  → "over_threshold" (fiscal impact!)
if (rate >= 0.38)  → "danger" (immediate action needed)
if (rate >= 0.30)  → "warning" (monitor closely)
if (rate < 0.30)   → "ok"
```

---

## Roadmap

- [ ] Email notifications when threshold approached
- [ ] Bulk import via CSV (add multiple employees)
- [ ] Integration with Swiss HR systems (Abacus, Sage, etc.)
- [ ] Multi-canton support (VD, VS, NE, JU specific rules)
- [ ] Employee invite flow (magic link)
- [ ] Sick leave / vacation calendar sync
- [ ] Annual AFC report in ELM format (electronic declaration)

---

## Legal References

- [Canton de Genève — Obligations de l'employeur](https://www.ge.ch/imposition-du-teletravail-personnes-frontalieres/obligations-employeur-matiere-teletravail)
- [Convention franco-suisse CDI — Avenant télétravail 2026](https://www.frontalier.org/actualites/teletravail-des-frontaliers-franco-suisses-2026-regles-seuils-et-risques-a-connaitre/)
- [Accord franco-suisse sur l'imposition du télétravail — rister.ch](https://www.rister.ch/post/teletravail-transfrontalier-suisse-france/)

---

## License

MIT — Feel free to use, modify, and deploy.

---

*Built for the ~200,000 French cross-border workers in Switzerland. 🇫🇷🤝🇨🇭*

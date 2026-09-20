# Dependency Intelligence Platform

> **Find dependencies before they become blockers.**
> AI-assisted enterprise platform for Product Managers that identifies, explains, validates, and tracks cross-functional dependencies before they become delivery blockers.

---

## 1. Key Features

- **Progressive AI Analysis Engine**: 6-stage evaluation scanning problem statements against enterprise systems, data stores, API contracts, and security boundaries.
- **Explainable Hybrid Confidence Model**: Recommends dependencies categorised as **High**, **Medium**, or **Potential** with explicit evidence, assumptions, conditions, and confidence factors.
- **Dynamic Clarification Engine**: Asks targeted questions (Yes/No, Multiple Choice, "Not sure"). Selecting *"Not sure"* preserves potential dependencies with lowered confidence without blocking the PM.
- **Two-Stage Architecture Document & Diagram Analysis**:
  - *Stage 1*: Components, systems, APIs, databases, and security tokens extraction.
  - *Stage 2*: Dependency impact diff showing newly uncovered dependencies and strengthened confidence.
- **Natural-Language Owner Updates**: Dependency owners can write status updates in freeform English (e.g. *"Waiting on API team; they need another two weeks"*). The AI parses this into proposed structured changes (status, target date, blocker) requiring human confirmation before updating the tracker.
- **Analysis Version History & "What Changed?" Diff**: Immutable version snapshots for every meaningful analysis change, allowing side-by-side comparison between any two versions.
- **Enterprise Knowledge Base**: Configurable teams directory with taxonomy categories, descriptions, LOB applicability, and semantic triggers.
- **Enterprise Knowledge Gaps**: Tracks dependencies identified by AI not currently in the knowledge base, allowing Admins to formally adopt them.
- **Governance Queue & Governed Enterprise Rules**: Evaluates recurring historical PM decisions into emerging patterns. Governed enterprise rules feature a complete formal lifecycle (*Draft ➔ Under Review ➔ Approved ➔ Published ➔ Retired*).
- **Comprehensive Audit History**: Filterable audit trail explicitly separating **AI Actions / Proposals** from **Human Decisions**.
- **Structured Enterprise Search**: Multi-faceted filtering across initiatives, dependencies, teams, and rules.
- **Persistent Role Selector**: Instantly switch between **Product Manager**, **Dependency Owner**, and **Admin / Governance**.

---

## 2. Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Validation**: Zod
- **Database**:
  - Production: Supabase PostgreSQL (Full migration script: `supabase/migrations/20260918_initial_schema.sql` and SQL seed: `supabase/seed.sql`)
  - Local Demo: File-backed / In-memory persistent database store pre-seeded with 5 realistic enterprise initiatives, 16 teams, rules, and governance records for zero-config instant evaluation.
- **AI Abstraction**: Provider-agnostic abstraction with OpenAI (`gpt-4o`) support and an automated high-fidelity **Enterprise Heuristic Fallback Engine** when API keys are omitted.

---

## 3. Getting Started Locally

### Prerequisites
- Node.js 18+ (Node 20 LTS recommended)
- npm / yarn / pnpm

### Quick Start
```bash
# 1. Clone repository & install dependencies
git clone <repo-url>
cd "Depedency tracker"
npm install

# 2. Setup Environment Variables (Optional - App runs out-of-the-box in Demo Mode!)
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 4. Environment Variables

Create `.env.local` to customize settings:

```env
# AI Provider (Optional)
# If omitted, platform runs in Enterprise Intelligence Fallback Mode using pre-configured enterprise rules & heuristics.
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-4o"

# Database Configuration (Supabase PostgreSQL - Optional)
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
DATABASE_URL="postgresql://postgres:password@db.your-project.supabase.co:5432/postgres"
```

---

## 5. Supabase PostgreSQL Deployment

To deploy the schema to your Supabase project:
1. Open the **SQL Editor** in your Supabase Dashboard.
2. Paste and run the contents of [`supabase/migrations/20260918_initial_schema.sql`](supabase/migrations/20260918_initial_schema.sql).
3. Paste and run the contents of [`supabase/seed.sql`](supabase/seed.sql) to populate demo initiatives, teams, and rules.

---

## 6. Vercel Deployment

This project is built for zero-friction Vercel deployment:
1. Push this repository to GitHub / GitLab.
2. In Vercel, click **Add New Project** and import the repository.
3. Add any optional environment variables (`OPENAI_API_KEY`, `DATABASE_URL`).
4. Deploy! Next.js will compile the static App Router pages and serverless API endpoints cleanly.

---

## 7. Product Principles & AI Trust Model

1. **AI recommends; humans decide.** The AI never silently commits or alters business decisions without PM or Owner approval.
2. **Every recommendation is explainable.** Displays *Why*, *Supporting Evidence*, *Classification*, *Conditions*, and *Confidence Factors*.
3. **Historical evidence is not automatically an enterprise rule.** Emerging patterns are queued in the Governance Queue for Admin approval.
4. **Existing initiative decisions never silently change.** When enterprise rules or knowledge bases update, affected initiatives are surfaced in an impact queue for PM review.
5. **Unknown information remains unknown.** Owners default to *Unassigned*, and selecting *"Not sure"* lowers confidence without inventing false specifics.

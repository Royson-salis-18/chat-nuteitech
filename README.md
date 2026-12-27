# NutriTech AI Chat & Agronomy Suite (`chat-nuteitech`)

Full-stack smart-farming platform pairing a **React + TypeScript + Vite + shadcn/ui** web application (`src/`, `1web/`) with a Python backend (`backend/`), crop/soil ML prediction (`Ml_prediction/`), and **Supabase** integration (`supabase/`).


## Real-World Application & Why It Exists

Smallholder farmers and agronomists receive dense lab soil reports or face sudden crop issues without immediate access to agricultural extension officers.

- **Problem solved**: Combines conversational agronomy guidance with ML-backed crop/soil predictions so farmers can turn raw soil numbers into practical planting and fertilizer decisions.

---

## Architecture

![Architecture](docs/architecture.svg)

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix UI)
- **Backend & ML**: Python (`backend/`, `Ml_prediction/`)
- **Database & Auth**: Supabase (`supabase/`)

---

## Setup & Usage

```bash
git clone https://github.com/Royson-salis-18/chat-nuteitech.git
cd chat-nuteitech
npm install
npm run dev
```

<div align="center">
  <img src="public/logo-specter.png" alt="Specter Legal OS Logo" width="300" />
  
  # Specter Legal OS
  
  **The Next-Generation Legal Operating System built for modern Law Firms and Solo Practitioners.**
  
  [![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![Supabase](https://img.shields.io/badge/Supabase-SSR-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
  [![Google Gemini](https://img.shields.io/badge/AI_Powered-Gemini_2.5-FF6F00?style=for-the-badge&logo=google)](https://deepmind.google/technologies/gemini/)

  [Features](#features) • [Tech Stack](#tech-stack) • [Database Architecture](#database-architecture) • [Getting Started](#getting-started)
</div>

<br/>

## 🎯 Overview

Specter Legal OS is a premium, multi-tenant Legal Practice Management platform designed to radically accelerate legal workflows. It unifies case management, client CRM, and document automation under a single, highly-secure interface. 

Powered by Server-Side Rendered (SSR) App Router architecture and heavily augmented by **Google Gemini 2.5 Flash**, Specter doesn't just store documents—it reads them, understands them, and assists attorneys in generating chronologies, risk assessments, and dynamic legal templates.

---

## ✨ Features

### 💼 Matter & Case Management
Full CRUD capabilities for active legal matters. Attorneys can track case descriptions, associated client data, active task lists, and utilize a real-time collaborative notepad.

### 🤖 AI Legal Assistant (Specter AI)
Upload massive case files, contracts, or evidence, and Specter AI instantly generates:
- **Executive Summaries**: High-level overviews of dense legal jargon.
- **Chronology Extraction**: Automated timelines of significant events.
- **Entity Detection**: Identification of key parties, witnesses, and organizations.
- **Risk Assessment**: Highlights potential liabilities and recommended interview questions.

### 📄 Document Studio
An advanced AI-powered legal document generator utilizing structured templates. Users can search and filter templates by category and use a Template Wizard (powered by Tiptap) to generate and save documents as PDFs or DOCX files directly to specific cases.

### 🏢 Multi-Tenant Workspaces & RBAC
Built for Solo Practitioners up to Corporate Legal Teams. Specter enforces strict Row Level Security (RLS) ensuring users only ever access data associated with their `organization_id`. Roles include Owner, Admin, Lawyer, and Legal Assistant.

### 👥 Client CRM
A unified view of your entire book of business. Automatically derived from active matters, displaying client contact info, active cases, and recent lifecycle activity.

---

## 🛠️ Tech Stack

Specter is built on the absolute bleeding edge of the modern web ecosystem:

- **Framework**: Next.js 16.2.9 (App Router)
- **Frontend**: React 19, Tailwind CSS v4, Framer Motion (Animations)
- **UI Components**: Shadcn UI, Base UI, Lucide Icons, Sonner
- **Database & Auth**: Supabase (PostgreSQL), Supabase Auth (SSR Cookies)
- **AI Integration**: Google Generative AI (`@google/generative-ai`)
- **Document Rendering**: Tiptap (Rich Text), HTML-to-DOCX, HTML2PDF.js

---

## 🗄️ Database Architecture

The PostgreSQL database is heavily secured using Supabase Row Level Security (RLS). Core tables include:

| Table | Description |
|-------|-------------|
| `organizations` | Represents workspaces, law firms, or solo practices. |
| `user_profiles` | Extended user data linked securely to `auth.users`. |
| `organization_members` | Manages RBAC linking users to workspaces with specific roles. |
| `subscriptions` | Tracks Razorpay billing tiers and feature limits. |
| `matters` | Core case files, including descriptions, types, and internal notes. |
| `documents` | Metadata for uploaded case files stored in Supabase Storage buckets. |
| `templates` | Global and custom legal templates for the Document Studio. |
| `audit_logs` | Immutable tracking of critical workspace events for legal compliance. |

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed on your local machine:
- Node.js (v18 or higher)
- npm or pnpm
- Supabase CLI (optional, but recommended for local DB testing)

### 2. Clone the Repository
```bash
git clone https://github.com/your-org/specter-legal-os.git
cd specter-legal-os
```

### 3. Environment Variables
Copy the example environment file and fill in your Supabase and Gemini keys.
```bash
cp .env.example .env.local
```

You will need:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GEMINI_API_KEY`

### 4. Install Dependencies
```bash
npm install
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 🏗️ Project Structure (App Router)

```text
src/
├── app/                  # Next.js App Router (Pages, Layouts, API Routes)
│   ├── api/              # Serverless functions (Downloads, Webhooks, AI)
│   ├── auth/             # Supabase SSR Login/Callback flows
│   ├── dashboard/        # Protected application routes
│   └── onboarding/       # Multi-step workspace creation
├── components/           # Reusable UI Components
│   ├── ui/               # Base Shadcn/Radix components
│   └── dashboard/        # Complex domain-specific components (Sidebar, Studio)
├── lib/                  # Utilities and shared logic
└── utils/                
    └── supabase/         # Supabase Client instantiation (Server & Browser)
```

---

## 🔒 Security & Compliance

Specter relies on Supabase SSR to securely parse authentication cookies at the edge. 
- **Server Actions** are strictly authenticated before any mutation.
- **Row Level Security (RLS)** is applied to every table, meaning any direct database request implicitly checks the `organization_id` of the authenticated user before returning a single byte of data.

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

<div align="center">
  <br/>
  <i>Built with precision for the modern legal era.</i>
</div>

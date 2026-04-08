# ReadActually

A personal knowledge library that auto-organizes everything you save, helps you find it when you need it, and intelligently surfaces what's worth reading next.

**Save it. Forget it. Find it when you need it.**

## Features

- 🤖 **Auto-Organization** — AI tags and summarizes everything you save
- 🔍 **Semantic Search** — Find content using natural language
- 📚 **Smart Queue** — AI picks what you should read next

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** Supabase (PostgreSQL + pgvector)
- **Auth:** Supabase Auth
- **AI:** OpenAI (GPT-4o-mini + text-embedding-3-small)
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

## Quick Start

### 1. Clone and Install

```bash
cd readactually
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → **New query**
3. Copy and paste the contents of `supabase-schema.sql`
4. Run the query

### 3. Configure Environment

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

Get your keys from:
- **Supabase:** Dashboard → Settings → API
- **OpenAI:** [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login, signup pages
│   │   ├── login/
│   │   └── signup/
│   ├── (protected)/      # Authenticated pages
│   │   ├── library/      # Main content library
│   │   ├── queue/        # Smart reading queue
│   │   ├── onboarding/   # New user onboarding
│   │   └── settings/     # User settings
│   ├── api/              # API routes
│   │   ├── items/        # CRUD for saved items
│   │   ├── search/       # Semantic search
│   │   └── queue/        # Queue management
│   ├── layout.tsx
│   ├── page.tsx          # Landing page
│   └── globals.css
├── components/
│   ├── AddItemModal.tsx
│   ├── ClusterSidebar.tsx
│   ├── ItemCard.tsx
│   └── Navbar.tsx
└── lib/
    ├── openai.ts         # AI helper functions
    └── supabase/
        ├── client.ts     # Browser client
        ├── server.ts     # Server client
        └── admin.ts      # Admin client
```

## How It Works

### Adding Content

1. Paste a URL or text
2. AI extracts title/content
3. AI generates tags, summary, and cluster
4. Embedding is created for semantic search
5. Item is saved to your library

### Semantic Search

Uses OpenAI embeddings + pgvector to find relevant content even if the exact words don't match.

### Smart Queue

AI analyzes your interests, reading history, and saved items to suggest what to read next.

## Customization

### AI Prompts

Edit prompts in `src/lib/openai.ts`:
- `generateTagsAndSummary` — Controls tagging and summarization
- `generateQueue` — Controls queue suggestions

### Styling

Uses Tailwind CSS. Main colors:
- Primary: Blue (#2563EB)
- Background: Gray-50 (#F9FAFB)

## License

MIT

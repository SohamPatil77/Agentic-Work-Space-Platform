# Outpost

**An agentic workspace where an AI agent draws on a canvas and writes documents while your team works alongside it in real time.**

## Overview

Planning a project usually means switching between a document, a whiteboard and an AI chat. Outpost puts all three in one workspace. Describe what you want to plan, and the agent draws the diagram and writes the document for you and your team to edit.

## Features

- **AI agent:** creates and edits both documents and diagrams from a simple prompt.
- **Visual canvas:** supports drawings, flows and database diagrams with editable tables.
- **Block-based editor:** makes it easy to write and organize structured documents.
- **Real-time collaboration:** shows live cursors and edits from your teammates.
- **Team workspaces:** lets everyone in an organization open and edit shared work.
- **Dashboard:** starts a new workspace from a typed or spoken prompt.
- **Kanban board:** organizes workspaces with drag and drop.
- **Sharing and export:** offers public read-only links and PDF export.
- **Subscriptions:** includes personal and team plans with usage limits.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js, React, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Authentication and billing | Clerk |
| Database and realtime | Supabase (PostgreSQL) |
| ORM | Prisma |
| AI | Vercel AI SDK, Google Gemini |
| Canvas | tldraw |
| Documents | BlockNote, Yjs |

## How it works

1. You describe an idea in the dashboard.
2. Gemini decides which tools the agent should use.
3. The agent's tools run in the browser and update the canvas and document.
4. Your team sees the changes live and can edit them.

## Getting started

### Requirements

- Node.js 22 or later
- Accounts on Clerk, Supabase and Google AI Studio

### 1. Install

```bash
git clone https://github.com/SohamPatil77/Agentic-Work-Space-Platform.git
cd Agentic-Work-Space-Platform
npm install
```

### 2. Add environment variables

Create a `.env` file:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_URL=
DIRECT_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
```

### 3. Set up the database

```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000.

## License

Licensed under GPL-3.0. This project includes modified code from another GPL-3.0 open-source project. See [LICENSE](LICENSE).

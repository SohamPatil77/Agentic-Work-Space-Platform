# Outpost

**An agentic workspace where teams plan, write and draw together with an AI agent.**

> 🚧 In active development. The roadmap shows what works today.

## About

Outpost brings documents, a visual canvas and an AI agent into one place. The goal is to describe an idea and have the agent draw the diagram and write the document while your team works alongside it.

## Roadmap

- [x] Dark, responsive interface
- [x] Sign-up and sign-in
- [x] Organizations for teams
- [ ] Database models and workspaces
- [ ] Dashboard and kanban board
- [ ] Block-based document editor
- [ ] Drawing canvas
- [ ] AI agent that writes and draws
- [ ] Real-time collaboration
- [ ] Public links and PDF export
- [ ] Subscription plans

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js, React, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Authentication | Clerk |
| Database | Supabase (PostgreSQL), Prisma |
| AI (planned) | Vercel AI SDK, Google Gemini |
| Editor and canvas (planned) | BlockNote, tldraw, Yjs |

## Getting started

You need Node.js 22 or later, plus free Clerk and Supabase accounts.

```bash
git clone https://github.com/SohamPatil77/Agentic-Work-Space-Platform.git
cd Agentic-Work-Space-Platform
npm install
```

Create a `.env` file:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
DATABASE_URL=
DIRECT_URL=
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000.

## License

Licensed under GPL-3.0. This project includes modified code from another GPL-3.0 open-source project. See [LICENSE](LICENSE).

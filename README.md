# Pomodoro Tracker

A focus and productivity tracking app built with Next.js. No account required — works instantly in the browser with localStorage, with optional cloud sync via Supabase.

## Features

- **Pomodoro Timer** — Classic (25/5/15 min), Long (50/10/20 min), or fully custom intervals
- **Auto mode switching** — breaks start automatically after each focus session; long break triggered every N cycles
- **Task management** — create color-coded tasks with planned pomodoro counts and due dates
- **Session tracking** — completed and interrupted sessions are both recorded
- **Dashboard** — today's pomodoro count, total focus time, active tasks
- **Analytics** — task breakdown (pie chart), weekly trend (stacked bar chart), yearly activity heatmap
- **Guest mode** — all data stored in localStorage, no login needed
- **Dark mode** — activates automatically while the timer is running

## Tech Stack

- [Next.js 14](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Zustand](https://github.com/pmndrs/zustand) — timer state management
- [Recharts](https://recharts.org) — charts and analytics
- [Supabase](https://supabase.com) — auth and cloud storage *(coming soon)*

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Roadmap

- [x] Guest mode with localStorage
- [x] Timer profiles and auto-switching
- [x] Task management and session assignment
- [x] Dashboard and analytics
- [ ] Supabase auth (email + password)
- [ ] Cloud sync for registered users
- [ ] Guest → registered user data migration

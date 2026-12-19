# AGENTS.md — Permanent Project Rules

## Project
**"Read Between the Lines"** — a daily 3-minute dry, deadpan observational gag & word-play game + 1 relatable daily poll.

## Stack
- React + Vite + TypeScript + Tailwind CSS.
- Static-first output to `dist/` so it deploys to Vercel/Netlify and later wraps cleanly into iOS and Android with Capacitor 8.

## Mobile-First Rules
- Design for `390×844` portrait first (`100dvh`, safe-area inset padding `env(safe-area-inset-*)`, thumb-friendly `>=44px` tap targets, no hover-only controls).

## Data Contract
- Load puzzles from `/daily.json` with a graceful hardcoded fallback if missing.
- Never store API keys in frontend code.

## Tone & UI
- Warm editorial minimalism (`#FAF9F6` background, crisp typography, understated transitions, zero cluttered ads or loud gradients).

## Verification
- Always run `npm run build` after code changes and fix any TypeScript or build errors before reporting back.

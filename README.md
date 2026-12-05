# Review Insights + Reply Drafter
**Live demo:** https://review-insights-dev407.vercel.app  |  **Portfolio write-up:** [PORTFOLIO.md](Market-Brief-Proof_PORTFOLIO.md)

A web app that turns customer reviews into themes, flags risky reviews for a person, and drafts polite replies.
**Nothing is published without human approval.**

**Live demo:** _add your Vercel link here_

## Problem
Owners get dozens of reviews and have no time to read, categorise and reply to all of them.

## Approach
1. Upload a reviews CSV (public reviews, names removed). Pick the column that holds the review text.
2. `/api/analyze` (Vercel serverless function) sends each review to a free hosted model (Groq, Llama 3.3 70B) and returns themes, sentiment, a risk flag and a draft reply.
3. A keyword safety rule (lawyer, food poisoning, police, FSSAI, discrimination, etc.) forces risky reviews to a person even if the model misses them. Risky reviews get no draft.
4. A person approves, edits or rejects each draft. The page tracks the edit rate and exports approved replies as CSV.
5. Optional: upload your own manual labels (`id,themes,needs_human`) and the page scores the AI against them.

## Project structure
```
api/analyze.js     serverless function: one review in, structured JSON out
api/health.js      checks the key and model are valid (never returns the key)
api/_lib.js        shared config
public/index.html  the whole front end
public/samples/    sample reviews + labels
```

## Run locally
```
npm i -g vercel
vercel dev
```
Create `.env` from `.env.example` and add a free key from https://console.groq.com.

## Deploy
Push to GitHub, import the repo at vercel.com/new, add the environment variable `GROQ_API_KEY`, deploy.
Optional overrides: `LLM_MODEL`, `LLM_BASE_URL`.

## Results (replace with your real numbers)
- Theme agreement with my labels: __ / 30
- Risky reviews caught: __ of __, false alarms: __
- Drafts needing edits: __ of __

## What failed
- (Write this honestly. It is the most valuable section.)

## Responsible use
Public reviews only, names removed. No personal data in prompts. Replies never promise refunds. Risky reviews go to a person. Nothing is posted without approval. The API key lives only in Vercel environment variables and is never committed.

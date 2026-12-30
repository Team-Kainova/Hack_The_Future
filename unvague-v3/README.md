# Unvague

Turn a messy client message (English, Hinglish, or mixed) into an agreed website scope. Unvague never guesses—it flags ambiguity, asks the right questions, and guards your scope.

## Problem
Clients send unstructured messages full of slang, vague requirements ("accha sa design"), and hidden scope creep. Freelancers and agencies waste hours deciphering them and often end up doing extra unpaid work.

## Solution
Unvague analyzes the message line-by-line:
- **Confirmed / Unclear / Excluded / Review / Ignore** tagging
- Priority-sorted **"Ask the client"** questions
- **Start meter** readiness tracking
- **Lock** to seal the brief
- **Scope Guard** to check follow-up requests against the locked scope
- Optional **LLM** integration for deeper scope extraction (falls back to rule engine if unavailable)

## Central Workflow
1. **Paste** the client message
2. **Review** the highlighted lines and correct any tags
3. **Answer** the priority questions
4. **Lock** the scope once the meter hits 100% and no lines are "Needs review"
5. **Check** any new follow-up messages against the locked scope using Scope Guard

## Setup
```bash
# Install dependencies (if needed for local dev)
# Run the test suite
node tests/run.js

# Serve locally
python3 -m http.server 8000 --directory public
```

### LLM Integration (Optional)
Unvague supports any OpenAI-compatible API. Set these environment variables:
```
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=your_api_key_here
LLM_MODEL=gpt-4o-mini
```
If no key is provided or the API fails (timeout, rate limit, bad JSON), the app automatically falls back to the rule engine and shows "Offline rules used".

## Tests
```bash
node tests/run.js
```
Should output: `Test suite: 179 / 179 lines passed (30 invented messages)`

## Limits
- Rule engine uses keyword/regex matching, so unusual syntax may need manual correction.
- LLM analysis depends on external API availability and rate limits.
- Scope Guard is rule-based only (does not use LLM).

## Deploy to Vercel
1. Push the repo to GitHub
2. Import the project into Vercel
3. Set the environment variables (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`)
4. Deploy — the `public/` folder serves the app and `api/analyse.js` runs as a serverless function.

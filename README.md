# Unvague

Turn a messy client message (English, Hinglish, or mixed) into an agreed website scope. Unvague never guesses—it flags ambiguity, asks the right questions, and guards your scope.

## Problem
Clients send unstructured messages full of slang, vague requirements ("accha sa design"), and hidden scope creep. Freelancers and agencies waste hours deciphering them and often end up doing extra unpaid work.

## Solution
Unvague analyzes the message line-by-line:
- **Confirmed / Unclear / Excluded / Review / Ignore** tagging.
- Priority-sorted **"Ask the client"** questions.
- **Start meter** readiness tracking.
- **Lock** to seal the brief.
- **Scope Guard** to check follow-up requests against the locked scope.
- **LLM Integration:** Optional deep scope extraction.

## Workflow
1. **Paste** client message.
2. **Review** highlighted tags.
3. **Answer** priority questions.
4. **Lock** to seal brief.
5. **Guard** against future scope creep.

## Stack
- Plain HTML, CSS, JavaScript (no framework).
- Vercel serverless function (`api/analyse.js`).

## Setup
```bash
# Run tests
node tests/run.js

# Serve locally
python3 -m http.server 8000 --directory public
```

## LLM Setup (Optional)
Set these environment variables in your deployment environment:
- `LLM_BASE_URL`
- `LLM_API_KEY`
- `LLM_MODEL` (e.g., `gpt-4o-mini`)

# Policy Desk: project notes

## What the app is for
Policy Desk helps support and warehouse staff at an online store find the rules for returns, refunds and backorders.
Each answer will point to the policy sentence behind it. Look: green.

## Main screens
- **Policy Library** (`/`): add a policy document, see it split into numbered chunks, re-split it, and test a question
  against the chunks (the three nearest chunks with their similarity scores).
- **Ask** (`/#/ask`): type a question, see the sources with their scores, or "No good source found". The **Test Set**
  button runs eight practice questions (the three from the step brief plus five more written for testing) and shows
  each question's chunks and scores side by side. Each run is saved.

## API endpoints (backend)
- `GET /api/policy/documents`: all documents with their chunks
- `POST /api/policy/documents` `{ title, body }`: add a document, split it and make the chunk vectors
- `POST /api/policy/documents/{id}/resplit`: rebuild a document's chunks with the current splitting rule
- `POST /api/policy/practice-data`: add the two practice documents (Returns Policy v3, Backorder Policy)
- `POST /api/policy/ask` `{ query }`: the three nearest chunks, each marked as a source when its score is at least 0.5
- `POST /api/policy/test-set`: runs the eight practice questions and saves the run in `search_runs`

## Storage
- `policy_documents` (id, title, body, created_at)
- `policy_chunks` (id, document_id, chunk_number, chunk_text, embedding vector(768)), searched with cosine distance
- `search_runs` (id, run_no, asked_at, question, best_score, no_source, candidates as JSON)

## Decisions
- Skill path step 1 (chunking): the splitting rule is still open. For now a chunk is one line (paragraph) of the text.
  The person will decide the rule and the chunk size; Re-split will apply it.

# Policy Desk: project notes

## What the app is for
Policy Desk helps support and warehouse staff at an online store find the rules for returns, refunds and backorders.
Each answer will point to the policy sentence behind it. Look: green.

## Main screens
- **Policy Library** (`/`): add a policy document, see it split into numbered chunks, re-split it, and test a question
  against the chunks (the three nearest chunks with their similarity scores).
- **Ask** (planned, not built yet): questions answered from the policies.

## API endpoints (backend)
- `GET /api/policy/documents`: all documents with their chunks
- `POST /api/policy/documents` `{ title, body }`: add a document, split it and make the chunk vectors
- `POST /api/policy/documents/{id}/resplit`: rebuild a document's chunks with the current splitting rule
- `POST /api/policy/practice-data`: add the two practice documents (Returns Policy v3, Backorder Policy)
- `POST /api/policy/search` `{ query }`: the three nearest chunks to a question

## Storage
- `policy_documents` (id, title, body, created_at)
- `policy_chunks` (id, document_id, chunk_number, chunk_text, embedding vector(768)), searched with cosine distance

## Decisions
- Skill path step 1 (chunking): the splitting rule is still open. For now a chunk is one line (paragraph) of the text.
  The person will decide the rule and the chunk size; Re-split will apply it.

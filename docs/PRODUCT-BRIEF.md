# Enterprise RAG Chatbot — Product Brief

Working title only. No brand name chosen yet — naming waits for a proper
trademark/domain check before any public launch or spending. Zero-cost demo
first.

## One-line product

Upload your company documents in an admin portal, get a plug-and-play
chatbot link (plus website embed + API) that answers customers and staff
only from your documents — with a citation on every answer, in their
language, and an honest "I don't know" instead of a hallucination.

## Why this can be unique (market check)

The market is crowded at the top: CustomGPT.ai, Glean, Microsoft Copilot
Studio, Google Agent Search, Amazon Bedrock Knowledge Bases, DocsBot and
many upload-and-chat widgets already exist. A plain "upload PDF, chat"
clone is not unique. The wedge for this product:

1. **Accuracy you can see** — built-in Accuracy Lab: admin adds golden
   questions with expected sources; every upload/model change re-runs them
   and shows retrieval recall, citation accuracy and no-answer behaviour
   before publishing. Competitors hide this; we make it the headline.
2. **Permission-aware by default (RBAC)** — each document/collection has
   roles (public / staff / manager / admin); the chatbot link a customer
   opens can never retrieve internal docs. Retrieval filters by role before
   ranking, not after.
3. **Multilingual, code-switching** — ask in Telugu/Hindi/English mix, get
   answered in kind, citations still point to the source document.
4. **Plug-and-play in minutes** — one shareable link, one embed snippet,
   one API key. No developer needed for the link; developers get
   API/webhooks.
5. **Human handoff + lead capture** — low-confidence answers route to a
   human / capture name+phone instead of guessing; unanswered questions
   become an admin to-do list ("knowledge gaps") so the bot improves
   weekly.
6. **Freshness & versioning** — re-upload replaces old version, stale
   docs flagged, deleted docs leave the index immediately, every answer
   shows document + page/section + last-updated.
7. **Scanned documents** — OCR for scanned PDFs and images, with an
   extracted-text preview and readability score; unreadable files are
   flagged honestly instead of silently "indexed".

Target first buyers: clinics, coaching institutes, real-estate teams,
support-heavy SMBs and mid-size companies — sold as a pair with a voice
agent (voice + document brain).

## Admin portal (core)

- Workspaces/collections (e.g. Support, HR, Sales) with role visibility
- Upload: PDF, DOCX, TXT, MD, CSV, XLSX, PPTX, scanned PDF/image (OCR);
  paste text; add URL
- Ingestion status per file: queued → parsing → chunking → indexed / failed
  with reason; page/section counts, chunk counts, last updated, version
- Extracted-text preview with readability score
- Test chat inside admin with retrieval inspector (which chunks, scores,
  plain-words why-no-answer diagnosis)
- Accuracy Lab: golden Q&A set, run evaluation, publish gate
- Chatbot settings: name, greeting, tone, languages, confidence threshold,
  handoff contact, lead capture on/off, branding colour
- Publish: shareable link, embed snippet, API key, webhook
- Analytics: questions, answered vs handed off, top gaps, citation rate,
  latency, feedback (thumbs up/down) with failing answers list
- Team & roles: owner/admin/editor/viewer; audit log of uploads/changes

## Accuracy architecture (production design)

- Structure-aware chunking (headings, lists, tables kept whole),
  ~300–500 tokens, small overlap only for narrative text
- Hybrid retrieval: dense embeddings + BM25 keyword (exact IDs, SKUs,
  error codes), fused with reciprocal rank fusion
- Searchable titles/headings; acronym, fuzzy and synonym matching for
  short queries
- Cross-encoder reranking of top candidates before generation
- Permission filter applied during retrieval (per collection/role)
- Grounded generation: answer only from retrieved evidence, structured
  output {answer, citations[], confidence, escalate}
- Citation validation: every citation must exist in retrieved set;
  unsupported claim → regenerate or escalate
- Confidence threshold: below it, say so + offer human/lead capture
- Evaluation: golden set (recall@k, citation accuracy, faithfulness,
  refusal quality), online feedback loop, weekly failure review
- Performance: streaming answers, cached embeddings, incremental
  re-indexing by content hash, small/fast model for routing, strong
  model only for final answer

## Stack

React + TypeScript + Tailwind (admin + widget), Node.js API,
PostgreSQL + pgvector (or MongoDB) for chunks/metadata, Redis queue for
ingestion, object storage for files, Docker + Nginx.
Demo build runs with local retrieval so it costs ₹0; real
embeddings/LLM keys plug in per paying customer.

## AI Model settings (BYOK)

- Settings → AI Model: customer sees which LLM is active, switches in
  one tap, sees model pricing, and connects their own account.
- **Payment and integration are the customer's only (BYOK):** customer
  pastes their own API key and pays the provider (OpenAI / Anthropic /
  Google / custom OpenAI-compatible) directly from their own account;
  no LLM cost is borne or marked up by the product. Clear banner +
  links to provider console/billing.
- Very user-friendly: plain language, current-model card (quality/speed,
  price per 1M tokens, estimated cost per 1,000 answers), one-tap
  presets (Save money / Balanced recommended / Best accuracy), catalog
  grouped Budget/Balanced/Best quality/Self-hosted, 3-step connect
  wizard (choose → paste key → test & save), masked key, remove key.
  Catalog prices are labelled with when they were checked and a reminder
  to confirm on the provider page.
- Switching needs no re-upload; fallback model + monthly budget alert;
  estimated usage shown, provider bill is final; key/quota
  failure falls back safely and alerts admin. Default: built-in demo
  engine ₹0, no key needed.

## Phases

- Phase 1: working product demo — landing, admin portal with real
  upload + indexing (including OCR for scanned files), live chatbot with
  citations and confidence, publish link/embed/API screens, analytics,
  Accuracy Lab
- Phase 2: real vector DB + LLM provider per customer, WhatsApp channel,
  connectors (Drive/SharePoint/website crawl), SSO, billing
- Phase 3: public launch under a checked brand name

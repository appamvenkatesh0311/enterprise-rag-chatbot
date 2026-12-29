# Enterprise RAG Chatbot

**Upload your documents. Get answers you can trust — with citations.**

A plug-and-play enterprise RAG (retrieval-augmented generation) chatbot module.
Upload your company documents in an admin portal, share one chatbot link (or
embed it on your website), and let customers and staff ask questions in their
own language. Every answer is grounded only in your documents, carries a
citation, shows a confidence score — and when the documents don't have the
answer, the chatbot says so honestly and offers a human handoff instead of
hallucinating.

> Working title. This is a product demo / reference build; a production
> deployment plugs in a real vector database and the customer's own LLM
> provider keys (see [Honest limits](#honest-limits)).

## Why not just another "upload PDF and chat" widget?

Plain upload-and-chat tools are everywhere. This product is built around the
things enterprises actually worry about:

1. **Accuracy you can see — the Accuracy Lab.** Admins add golden questions
   with expected sources. Every upload or model change re-runs them and shows
   retrieval recall, citation accuracy, and no-answer behaviour *before*
   publishing. A publish gate stops a broken knowledge base from going live.
2. **Permission-aware retrieval (RBAC).** Every document/collection has a
   visibility role — public, staff, manager, admin. The link a customer opens
   can never retrieve internal documents: the role filter is applied during
   retrieval, before ranking, not after.
3. **Citations + confidence on every answer.** Answers cite the source
   document and section, show how confident the system is, and refuse
   honestly below a confidence threshold, routing to a human or capturing a
   lead instead of guessing.
4. **Multilingual, code-switching.** Ask in English, Hindi, Telugu — or a
   natural mix — and get answered in kind, with citations still pointing at
   the source document.
5. **Scanned documents included.** Text-based files are parsed directly;
   scanned PDFs and images go through OCR, with an extracted-text preview and
   a readability score so admins can verify what the chatbot can actually
   read. Unreadable files are flagged honestly — never silently "indexed".
6. **It improves itself.** Unanswered and low-confidence questions become a
   knowledge-gap to-do list for the admin, so the bot gets better every week.
7. **Your model, your bill (BYOK).** See below.

## Features

### Admin portal
- **Knowledge base** with collections (e.g. Support, HR, Sales) and per-role
  visibility
- **Upload** PDF, DOCX, TXT, MD, CSV, XLSX, PPTX; paste text; add a URL;
  scanned PDFs and PNG/JPG images via OCR
- **Per-file ingestion status**: parsing → chunking → indexed / failed with a
  plain-language reason, page and chunk counts, version, last updated
- **Extracted-text preview** with a readability score — see exactly what the
  chatbot can read before trusting it
- **Test chat with retrieval inspector**: which chunks were retrieved, their
  scores, and a plain-words explanation when there is no answer (including
  "a matching document exists but is hidden from this role")
- **Accuracy Lab**: golden questions, evaluation runs, publish gate
- **Publish**: shareable chatbot link, website embed snippet, API key, webhook
- **Analytics**: questions asked, answered vs handed off, citation rate,
  latency, thumbs up/down feedback, top knowledge gaps
- **Leads inbox** from human-handoff capture
- **Team & roles** (owner / admin / editor / viewer) with an **audit log** of
  uploads and changes

### Public chatbot
- Answers only from documents visible to the visitor's role
- Citations, confidence score, and suggested questions
- English / Hindi / Telugu, including mixed-language questions
- Honest "I don't know" with human handoff and lead capture
- Feedback on every answer

### Settings → AI Model (BYOK)
- See exactly which LLM is active, and switch in **one tap** — no re-uploading
  documents
- Plain-language presets: **Save money**, **Balanced** (recommended),
  **Best accuracy**
- Visible pricing: price per 1M tokens and an estimated cost per 1,000
  answers, before you commit
- **Payment and integration belong to the customer**: paste your own API key
  (OpenAI, Anthropic, Google, or any OpenAI-compatible endpoint) and pay the
  provider directly from your own account. No markup, no middleman billing.
- 3-step connect wizard (choose model → paste key → test & save), masked key,
  remove-key option, provider console/billing links
- Fallback model and monthly budget alert; if a key or quota fails, the
  chatbot falls back safely and alerts the admin
- Default: a built-in demo engine at ₹0, no key needed to evaluate

## Architecture

```
Upload (PDF/DOCX/…/scan/image/URL/paste)
        │
        ▼
Parse / OCR ──► readability gate ──► structure-aware chunking
        │                                   │
        │                                   ▼
        │                         hybrid index (dense + BM25)
        ▼                                   │
Admin preview + Accuracy Lab                ▼
                              Question ──► role-filtered hybrid retrieval
                                                │
                                                ▼
                                     reranking ──► grounded generation
                                                │
                                                ▼
                              citation validation ──► confidence check
                                                │
                          ┌─────────────────────┴─────────────────────┐
                          ▼                                           ▼
                  answer + citations + confidence        honest no-answer
                                                            + handoff / lead
```

- **Structure-aware chunking** — headings, lists, and tables kept whole;
  ~300–500 token chunks with small overlap for narrative text
- **Hybrid retrieval** — dense embeddings for meaning plus BM25 keyword search
  for exact IDs, SKUs, and error codes, fused with reciprocal rank fusion
- **Short-query handling** — document titles and headings are searchable;
  acronym, fuzzy, and synonym matching so "PCC", "slot time", or a document
  title still find the right passage
- **Reranking** of top candidates before generation
- **Permission filter during retrieval**, per collection and role
- **Grounded generation** — answer only from retrieved evidence, structured
  output: `{ answer, citations[], confidence, escalate }`
- **Citation validation** — every citation must exist in the retrieved set;
  an unsupported claim triggers regeneration or escalation
- **Confidence threshold** — below it, say so and offer a human
- **Evaluation loop** — golden set scoring (recall@k, citation accuracy,
  faithfulness, refusal quality) plus online feedback review
- **Freshness** — re-upload replaces the old version, stale documents are
  flagged, deleted documents leave the index immediately

### Stack
React + TypeScript + Tailwind (admin portal, chatbot, widget), Node.js API,
PostgreSQL + pgvector (or MongoDB) for chunks/metadata, a queue for
ingestion, object storage for files, Docker + Nginx. The demo build runs
with local retrieval so it costs ₹0 to evaluate; production plugs in real
embeddings and LLM keys per customer.

## Quick start (embed)

```html
<script>
  window.RAG_CHAT_CONFIG = {
    endpoint: "https://your-domain.com/api/ask",
    title: "Ask us anything",
    greeting: "Hello! Ask me anything about our services and policies."
  };
</script>
<script src="https://your-domain.com/widget/rag-chat-widget.js" defer></script>
```

See [`examples/embed-and-api.md`](examples/embed-and-api.md) for the embed
snippet, the ask API, and the webhook payload. A self-contained widget
implementation is in [`widget/rag-chat-widget.js`](widget/rag-chat-widget.js).

## Honest limits

- **Working title only.** No final brand name yet — naming waits for a proper
  trademark/domain check before any public launch.
- **Demo engine by default (₹0).** The built-in engine demonstrates retrieval,
  citations, RBAC, and the Accuracy Lab without any API key. Production
  answer quality comes from the customer's own LLM provider key (BYOK).
- **Per-customer production pieces.** A real deployment adds a production
  vector database, the customer's embedding/LLM provider keys, and their own
  domain — embed/API examples therefore use a `your-domain.com` placeholder
  until deployment.
- **Legacy formats.** Very old binary `.doc` files should be converted to
  DOCX/PDF first; scanned files depend on OCR quality, which is why the
  extracted-text preview and readability score exist.

## Roadmap

- WhatsApp channel
- Connectors: Google Drive, SharePoint, website crawl
- SSO and per-customer billing
- More OCR and answer languages

## Author

Built by **Appam Venkatesh**, Senior Software Engineer (full-stack), Hyderabad.
Portfolio: https://appam-venkatesh.netlify.app/

## License

MIT — see [LICENSE](LICENSE).

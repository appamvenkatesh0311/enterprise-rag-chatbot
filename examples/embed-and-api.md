# Embed, API and webhook examples

All URLs, keys and IDs below are placeholders. Replace `your-domain.com`
with your deployment domain and `YOUR_API_KEY` with the key generated in
the admin portal under **Publish**. Never commit a real API key to source
control.

## 1. Website embed

Paste before `</body>` on any page. The widget renders a chat button in
the bottom-right corner and talks to your ask endpoint.

```html
<script>
  window.RAG_CHAT_CONFIG = {
    endpoint: "https://your-domain.com/api/ask",
    title: "Ask us anything",
    greeting: "Hello! Ask me anything about our services and policies.",
    accentColor: "#4f46e5"
  };
</script>
<script src="https://your-domain.com/widget/rag-chat-widget.js" defer></script>
```

No build step or framework is required on the host page. A reference
implementation of the widget is in
[`../widget/rag-chat-widget.js`](../widget/rag-chat-widget.js).

## 2. Ask API

`POST /api/ask`

Headers:

```
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY
```

Request:

```json
{
  "question": "What are your opening hours on Sunday?",
  "visitorRole": "public",
  "language": "en"
}
```

- `visitorRole` — `public`, `staff`, `manager` or `admin`. Retrieval only
  ever returns documents visible to this role.
- `language` — `en`, `hi` or `te`. Mixed-language questions are fine.

Answered response:

```json
{
  "answered": true,
  "answer": "We are open on Sundays from 10 AM to 2 PM. [1]",
  "confidence": 0.92,
  "citations": [
    {
      "n": 1,
      "documentName": "Patient Guide — Appointments & Fees",
      "heading": "Clinic Timings",
      "snippet": "Sunday: 10 AM – 2 PM (appointments only)."
    }
  ],
  "language": "en",
  "latencyMs": 412
}
```

Honest no-answer response (below the confidence threshold — offer a human
handoff instead of guessing):

```json
{
  "answered": false,
  "answer": null,
  "confidence": 0.21,
  "citations": [],
  "handoff": {
    "message": "I don't have that in our documents yet. Leave your name and phone and our team will get back to you."
  },
  "language": "en",
  "latencyMs": 388
}
```

## 3. Webhook

If a webhook URL is configured under **Publish**, events are POSTed as
JSON. Example: a visitor asked something the documents could not answer
(a knowledge gap), or left their details for a human handoff.

```json
{
  "event": "lead.captured",
  "workspace": "your-workspace-slug",
  "createdAt": "2026-01-01T10:00:00.000Z",
  "data": {
    "name": "Example Visitor",
    "contact": "visitor@example.com",
    "question": "Do you offer home delivery?",
    "channel": "widget"
  }
}
```

Other event types follow the same envelope (`event`, `workspace`,
`createdAt`, `data`), for example `question.unanswered` with the question
text and confidence, so your CRM or ticketing tool can follow up.

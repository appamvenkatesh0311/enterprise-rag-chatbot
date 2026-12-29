/**
 * Enterprise RAG Chatbot — embeddable widget (reference implementation)
 *
 * Usage:
 *   <script>
 *     window.RAG_CHAT_CONFIG = {
 *       endpoint: "https://your-domain.com/api/ask",
 *       title: "Ask us anything",
 *       greeting: "Hello! Ask me anything about our services and policies.",
 *       accentColor: "#4f46e5"
 *     };
 *   </script>
 *   <script src="https://your-domain.com/widget/rag-chat-widget.js" defer></script>
 *
 * The widget contains no secrets. The endpoint is expected to enforce
 * document visibility (RBAC) server-side; visitors always ask as "public"
 * unless the host page deliberately configures a different role for an
 * authenticated internal page.
 */
(function () {
  "use strict";

  var config = window.RAG_CHAT_CONFIG || {};
  var endpoint = config.endpoint;
  if (!endpoint) {
    if (window.console) console.warn("[rag-chat] RAG_CHAT_CONFIG.endpoint is not set");
    return;
  }
  var title = config.title || "Ask us anything";
  var greeting =
    config.greeting || "Hello! Ask me anything — I answer only from our official documents.";
  var accent = config.accentColor || "#4f46e5";
  var visitorRole = config.visitorRole || "public";
  var language = config.language || "en";

  var style = document.createElement("style");
  style.textContent =
    ".ragc-btn{position:fixed;right:20px;bottom:20px;z-index:99999;border:0;border-radius:999px;" +
    "padding:12px 18px;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}" +
    ".ragc-panel{position:fixed;right:20px;bottom:76px;z-index:99999;width:min(360px,calc(100vw - 32px));" +
    "height:min(520px,calc(100vh - 110px));display:none;flex-direction:column;background:#fff;color:#111;" +
    "border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.28);overflow:hidden;font:14px system-ui,sans-serif}" +
    ".ragc-head{padding:14px 16px;color:#fff;font-weight:700}" +
    ".ragc-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f7f7fa}" +
    ".ragc-msg{max-width:85%;padding:10px 12px;border-radius:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}" +
    ".ragc-bot{align-self:flex-start;background:#fff;border:1px solid #e5e5ef}" +
    ".ragc-user{align-self:flex-end;color:#fff}" +
    ".ragc-cite{margin-top:8px;font-size:12px;color:#555;border-top:1px solid #eee;padding-top:6px}" +
    ".ragc-conf{margin-top:4px;font-size:11px;color:#888}" +
    ".ragc-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e5ef;background:#fff}" +
    ".ragc-input{flex:1;border:1px solid #d8d8e4;border-radius:10px;padding:10px;font:14px system-ui,sans-serif}" +
    ".ragc-send{border:0;border-radius:10px;padding:10px 14px;color:#fff;font-weight:600;cursor:pointer}" +
    ".ragc-send:disabled{opacity:.55;cursor:default}";
  document.head.appendChild(style);

  var button = document.createElement("button");
  button.className = "ragc-btn";
  button.type = "button";
  button.textContent = "Chat";
  button.style.background = accent;
  button.setAttribute("aria-label", "Open chat");

  var panel = document.createElement("div");
  panel.className = "ragc-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", title);

  var head = document.createElement("div");
  head.className = "ragc-head";
  head.style.background = accent;
  head.textContent = title;

  var msgs = document.createElement("div");
  msgs.className = "ragc-msgs";

  var form = document.createElement("form");
  form.className = "ragc-form";
  var input = document.createElement("input");
  input.className = "ragc-input";
  input.type = "text";
  input.placeholder = "Type your question…";
  input.setAttribute("aria-label", "Type your question");
  var send = document.createElement("button");
  send.className = "ragc-send";
  send.type = "submit";
  send.textContent = "Send";
  send.style.background = accent;
  form.appendChild(input);
  form.appendChild(send);

  panel.appendChild(head);
  panel.appendChild(msgs);
  panel.appendChild(form);
  document.body.appendChild(panel);
  document.body.appendChild(button);

  function addMessage(text, who) {
    var el = document.createElement("div");
    el.className = "ragc-msg " + (who === "user" ? "ragc-user" : "ragc-bot");
    if (who === "user") el.style.background = accent;
    el.textContent = text;
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
    return el;
  }

  function addAnswer(data) {
    var el = addMessage(
      data && data.answered && data.answer
        ? data.answer
        : (data && data.handoff && data.handoff.message) ||
            "I don't have that in our documents yet. Please contact our team and we will help you.",
      "bot"
    );
    if (data && Array.isArray(data.citations) && data.citations.length) {
      var cite = document.createElement("div");
      cite.className = "ragc-cite";
      cite.textContent =
        "Sources: " +
        data.citations
          .map(function (c) {
            return "[" + c.n + "] " + c.documentName + (c.heading ? " — " + c.heading : "");
          })
          .join("  ·  ");
      el.appendChild(cite);
    }
    if (data && typeof data.confidence === "number") {
      var conf = document.createElement("div");
      conf.className = "ragc-conf";
      conf.textContent = "Confidence: " + Math.round(data.confidence * 100) + "%";
      el.appendChild(conf);
    }
    msgs.scrollTop = msgs.scrollHeight;
  }

  var opened = false;
  button.addEventListener("click", function () {
    var show = panel.style.display !== "flex";
    panel.style.display = show ? "flex" : "none";
    button.textContent = show ? "Close" : "Chat";
    if (show && !opened) {
      opened = true;
      addMessage(greeting, "bot");
    }
    if (show) input.focus();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var question = input.value.trim();
    if (!question) return;
    input.value = "";
    addMessage(question, "user");
    send.disabled = true;
    var pending = addMessage("Thinking…", "bot");

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: question,
        visitorRole: visitorRole,
        language: language
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed: " + res.status);
        return res.json();
      })
      .then(function (data) {
        pending.remove();
        addAnswer(data);
      })
      .catch(function () {
        pending.remove();
        addMessage(
          "Sorry, I could not reach the chatbot just now. Please try again in a moment.",
          "bot"
        );
      })
      .finally(function () {
        send.disabled = false;
        input.focus();
      });
  });
})();

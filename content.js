(() => {
  const SELECTORS = {
    inputPlate: '[data-xid="aim-mars-input-plate"]',
    composer: 'textarea[placeholder="Ask anything"]',
    sendButton: 'button[data-xid="input-plate-send-button"]',
    turnRoot: '[data-xid="aim-mars-turn-root"]',
  };

  const HIGHLIGHT_LIMIT = 1500;
  const DEFAULT_QUESTION = "Explain this in more detail.";
  const WAIT_TIMEOUT_MS = 15000;
  const READY_RETRY_MS = 250;
  const READY_RETRY_LIMIT = 20;

  const HOST_ID = "aim-ask-in-popup-host";

  let ui = null;
  let capturedHighlight = "";
  let hideTimer = 0;

  function isAiModePage() {
    try {
      const url = new URL(location.href);
      return url.pathname === "/search" && url.searchParams.get("udm") === "50";
    } catch {
      return false;
    }
  }

  function isAiModeChat() {
    return isAiModePage() && Boolean(document.querySelector(SELECTORS.turnRoot));
  }

  function clipHighlight(text) {
    const trimmed = text.replace(/\s+/g, " ").trim();
    if (trimmed.length <= HIGHLIGHT_LIMIT) return trimmed;
    return trimmed.slice(0, HIGHLIGHT_LIMIT).trim();
  }

  function buildPrompt(highlight, question) {
    const asked = question.trim() || DEFAULT_QUESTION;
    return `About this part of your answer: "${highlight}"\n\n${asked}`;
  }

  function isEditableTarget(node) {
    if (!node) return false;
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!element) return false;
    return Boolean(
      element.closest("textarea, input, [contenteditable='true'], [contenteditable='']")
    );
  }

  function selectionIsInsideField(selection) {
    if (!selection || selection.rangeCount === 0) return false;
    return isEditableTarget(selection.anchorNode) || isEditableTarget(selection.focusNode);
  }

  function getSelectionRect(selection) {
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    const rects = range.getClientRects();
    if (rects.length) return rects[rects.length - 1];
    const rect = range.getBoundingClientRect();
    return rect && (rect.width || rect.height) ? rect : null;
  }

  function ensureUi() {
    if (ui) return ui;

    const host = document.createElement("div");
    host.id = HOST_ID;
    host.style.all = "initial";
    host.style.position = "fixed";
    host.style.inset = "0";
    host.style.pointerEvents = "none";
    host.style.zIndex = "2147483646";
    document.documentElement.appendChild(host);

    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        * { box-sizing: border-box; font-family: "Google Sans", Roboto, Arial, sans-serif; }
        .wrap {
          position: fixed;
          pointer-events: auto;
          display: none;
        }
        .button, .panel, .notice {
          background: #ffffff;
          color: #202124;
          border: 1px solid #dadce0;
          box-shadow: 0 8px 24px rgba(60, 64, 67, 0.18);
        }
        .button {
          border-radius: 999px;
          padding: 8px 12px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .button:hover { background: #f8f9fa; }
        .panel, .notice {
          width: 280px;
          border-radius: 12px;
          padding: 10px;
        }
        .quote {
          margin: 0 0 8px;
          color: #5f6368;
          font-size: 12px;
          line-height: 1.4;
          max-height: 48px;
          overflow: hidden;
        }
        .hint {
          margin: 0 0 8px;
          color: #5f6368;
          font-size: 11px;
          line-height: 1.4;
        }
        textarea {
          width: 100%;
          min-height: 72px;
          resize: vertical;
          border: 1px solid #dadce0;
          border-radius: 8px;
          padding: 8px;
          font-size: 13px;
          line-height: 1.4;
          color: inherit;
          background: transparent;
        }
        textarea:focus { outline: 2px solid #1a73e8; border-color: #1a73e8; }
        .row {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 8px;
        }
        .action {
          border: 0;
          border-radius: 999px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .primary { background: #1a73e8; color: #fff; }
        .ghost { background: transparent; color: #1a73e8; }
        .notice p { margin: 0 0 8px; font-size: 13px; line-height: 1.4; }
        @media (prefers-color-scheme: dark) {
          .button, .panel, .notice {
            background: #202124;
            color: #e8eaed;
            border-color: #5f6368;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
          }
          .button:hover { background: #303134; }
          .quote, .hint { color: #9aa0a6; }
          textarea { border-color: #5f6368; }
          .ghost { color: #8ab4f8; }
          .primary { background: #8ab4f8; color: #202124; }
        }
      </style>
      <div class="wrap button-wrap"><button class="button" type="button">Ask in popup</button></div>
      <div class="wrap panel-wrap">
        <div class="panel">
          <p class="quote"></p>
          <p class="hint">Sends this highlight and your question to the same AI Mode chat in a popup window.</p>
          <textarea placeholder="Ask a question, or leave blank to explain"></textarea>
          <div class="row">
            <button class="action ghost cancel" type="button">Cancel</button>
            <button class="action primary send" type="button">Ask</button>
          </div>
        </div>
      </div>
      <div class="wrap notice-wrap">
        <div class="notice">
          <p class="notice-text"></p>
          <div class="row">
            <button class="action ghost dismiss" type="button">Close</button>
            <button class="action primary copy" type="button">Copy question</button>
          </div>
        </div>
      </div>
    `;

    ui = {
      host,
      shadow,
      buttonWrap: shadow.querySelector(".button-wrap"),
      panelWrap: shadow.querySelector(".panel-wrap"),
      noticeWrap: shadow.querySelector(".notice-wrap"),
      button: shadow.querySelector(".button"),
      quote: shadow.querySelector(".quote"),
      input: shadow.querySelector("textarea"),
      cancel: shadow.querySelector(".cancel"),
      send: shadow.querySelector(".send"),
      noticeText: shadow.querySelector(".notice-text"),
      copy: shadow.querySelector(".copy"),
      dismiss: shadow.querySelector(".dismiss"),
      pendingPrompt: "",
    };

    const stopPageShortcuts = (event) => {
      event.stopPropagation();
    };
    host.addEventListener("keydown", (event) => {
      stopPageShortcuts(event);
      if (event.key === "Escape") hideAll();
    });
    host.addEventListener("keyup", stopPageShortcuts);
    host.addEventListener("keypress", stopPageShortcuts);

    ui.button.addEventListener("mousedown", (event) => {
      event.preventDefault();
    });
    ui.button.addEventListener("click", openQuestionBox);
    ui.cancel.addEventListener("click", hideAll);
    ui.send.addEventListener("click", submitQuestion);
    ui.dismiss.addEventListener("click", hideAll);
    ui.copy.addEventListener("click", copyPendingPrompt);
    ui.input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submitQuestion();
      }
    });

    return ui;
  }

  function rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  function findGoogleAskAboutRect() {
    const nodes = document.querySelectorAll("button, [role='button']");
    for (const node of nodes) {
      const label = `${node.getAttribute("aria-label") || ""} ${node.textContent || ""}`
        .replace(/\s+/g, " ")
        .trim();
      if (!/\bAsk about\b/i.test(label)) continue;
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) return rect;
    }
    return null;
  }

  function placeWrap(wrap, rect) {
    const width = wrap === ui.buttonWrap ? 130 : 280;
    const height = wrap === ui.buttonWrap ? 36 : 220;
    let left = Math.min(
      Math.max(8, rect.left),
      Math.max(8, window.innerWidth - width - 8)
    );
    let top = rect.bottom + 10;
    if (top + height > window.innerHeight - 8) {
      top = Math.max(8, rect.top - height - 10);
    }
    wrap.style.left = `${left}px`;
    wrap.style.top = `${top}px`;
    wrap.style.display = "block";

    if (wrap !== ui.buttonWrap) return;

    const googleRect = findGoogleAskAboutRect();
    if (!googleRect) return;
    const ours = wrap.getBoundingClientRect();
    if (!rectsOverlap(ours, googleRect)) return;

    left = googleRect.right + 8;
    if (left + width > window.innerWidth - 8) {
      left = Math.max(8, googleRect.left - width - 8);
    }
    wrap.style.left = `${left}px`;
    wrap.style.top = `${Math.max(8, googleRect.top)}px`;
  }

  function hideAll() {
    if (!ui) return;
    ui.buttonWrap.style.display = "none";
    ui.panelWrap.style.display = "none";
    ui.noticeWrap.style.display = "none";
  }

  function showButtonForSelection() {
    if (!isAiModeChat()) {
      hideAll();
      return;
    }

    const selection = window.getSelection();
    const text = selection ? selection.toString() : "";
    if (!text.trim() || selectionIsInsideField(selection)) {
      if (ui && ui.panelWrap.style.display !== "block") hideAll();
      return;
    }

    const rect = getSelectionRect(selection);
    if (!rect) return;

    capturedHighlight = clipHighlight(text);
    const current = ensureUi();
    current.panelWrap.style.display = "none";
    current.noticeWrap.style.display = "none";
    placeWrap(current.buttonWrap, rect);
    window.setTimeout(() => {
      if (current.buttonWrap.style.display === "block") {
        placeWrap(current.buttonWrap, rect);
      }
    }, 80);
  }

  function openQuestionBox() {
    if (!capturedHighlight) return;
    const current = ensureUi();
    const rect = current.buttonWrap.getBoundingClientRect();
    current.quote.textContent = capturedHighlight;
    current.input.value = "";
    current.buttonWrap.style.display = "none";
    current.noticeWrap.style.display = "none";
    placeWrap(current.panelWrap, rect);
    current.input.focus();
  }

  function showNotice(message, prompt) {
    const current = ensureUi();
    current.pendingPrompt = prompt || "";
    current.noticeText.textContent = message;
    current.copy.style.display = prompt ? "inline-block" : "none";
    current.buttonWrap.style.display = "none";
    current.panelWrap.style.display = "none";
    current.noticeWrap.style.left = "16px";
    current.noticeWrap.style.top = "16px";
    current.noticeWrap.style.display = "block";
  }

  async function copyPendingPrompt() {
    if (!ui || !ui.pendingPrompt) return;
    try {
      await navigator.clipboard.writeText(ui.pendingPrompt);
      ui.noticeText.textContent = "Question copied. Paste it into the chat box.";
    } catch {
      ui.noticeText.textContent = "Could not copy automatically. Select and copy the question from the chat if needed.";
    }
  }

  function submitQuestion() {
    if (!capturedHighlight) return;
    const question = ui.input.value;
    const prompt = buildPrompt(capturedHighlight, question);
    hideAll();

    chrome.runtime.sendMessage(
      {
        type: "ask",
        url: location.href,
        prompt,
      },
      (response) => {
        if (chrome.runtime.lastError || !response || !response.ok) {
          const error =
            (response && response.error) ||
            (chrome.runtime.lastError && chrome.runtime.lastError.message) ||
            "Could not open the popup window.";
          showNotice(error, prompt);
        }
      }
    );
  }

  function findComposer() {
    const plate = document.querySelector(SELECTORS.inputPlate);
    if (plate) {
      const nested = plate.querySelector("textarea");
      if (nested) return nested;
    }
    return document.querySelector(SELECTORS.composer);
  }

  function findSendButton() {
    return document.querySelector(SELECTORS.sendButton);
  }

  function historyLooksLoaded() {
    const params = new URLSearchParams(location.search);
    const expectsHistory = Boolean(params.get("mtid") || params.get("mstk"));
    if (!expectsHistory) return true;
    return document.querySelectorAll(SELECTORS.turnRoot).length > 0;
  }

  function setNativeValue(element, value) {
    const prototype =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");
    if (descriptor && descriptor.set) {
      descriptor.set.call(element, value);
    } else {
      element.value = value;
    }
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function pressButton(button) {
    button.dispatchEvent(
      new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window })
    );
    button.dispatchEvent(
      new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window })
    );
    button.click();
  }

  function waitFor(predicate, timeoutMs) {
    return new Promise((resolve) => {
      if (predicate()) {
        resolve(true);
        return;
      }

      const observer = new MutationObserver(() => {
        if (predicate()) {
          cleanup(true);
        }
      });
      const timer = window.setTimeout(() => cleanup(false), timeoutMs);

      function cleanup(result) {
        observer.disconnect();
        window.clearTimeout(timer);
        resolve(result);
      }

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    });
  }

  async function sendPromptInPopup(prompt) {
    const historyReady = await waitFor(historyLooksLoaded, WAIT_TIMEOUT_MS);
    if (!historyReady) {
      showNotice(
        "The earlier chat did not load in this window, so the question was not sent.",
        prompt
      );
      return;
    }

    const composerReady = await waitFor(() => Boolean(findComposer()), 4000);
    const composer = findComposer();
    if (!composerReady || !composer) {
      showNotice(
        "The chat box could not be found, so the question was not sent.",
        prompt
      );
      return;
    }

    composer.focus();
    setNativeValue(composer, prompt);

    const sendReady = await waitFor(() => {
      const button = findSendButton();
      return Boolean(button && !button.disabled);
    }, 4000);

    const button = findSendButton();
    if (sendReady && button && !button.disabled) {
      pressButton(button);
      return;
    }

    composer.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true,
      })
    );

    window.setTimeout(() => {
      if (composer.value.trim() === prompt.trim()) {
        showNotice(
          "The question was filled in, but it could not be sent automatically.",
          prompt
        );
      }
    }, 800);
  }

  function requestPendingPrompt(attempt) {
    chrome.runtime.sendMessage({ type: "ready" }, (response) => {
      if (chrome.runtime.lastError) {
        startMainUi();
        return;
      }

      if (response && typeof response.prompt === "string" && response.prompt) {
        sendPromptInPopup(response.prompt);
        return;
      }

      if (response && response.retry && attempt < READY_RETRY_LIMIT) {
        window.setTimeout(() => requestPendingPrompt(attempt + 1), READY_RETRY_MS);
        return;
      }

      if (response && response.isPopup) {
        return;
      }

      startMainUi();
    });
  }

  function startMainUi() {
    if (window.__aimAskInPopupMainUi) return;
    window.__aimAskInPopupMainUi = true;

    document.addEventListener("mouseup", () => {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(showButtonForSelection, 10);
    });

    document.addEventListener("keyup", (event) => {
      if (event.key === "Shift" || event.key.startsWith("Arrow")) {
        showButtonForSelection();
      }
    });

    document.addEventListener("mousedown", (event) => {
      if (!ui) return;
      if (event.target === ui.host) return;
      hideAll();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideAll();
    });

    window.addEventListener("scroll", hideAll, true);
  }

  requestPendingPrompt(0);
})();

const SESSION_KEYS = {
  windowId: "popupWindowId",
  tabId: "popupTabId",
  prompt: "pendingPrompt",
};

const POPUP_WIDTH = 520;
const POPUP_HEIGHT = 760;

function isAllowedAiModeUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return (
      url.protocol === "https:" &&
      url.hostname === "www.google.com" &&
      url.pathname === "/search" &&
      url.searchParams.get("udm") === "50"
    );
  } catch {
    return false;
  }
}

function sanitizeAiModeUrl(rawUrl) {
  const url = new URL(rawUrl);
  url.hash = "";
  return url.toString();
}

async function readSession() {
  return chrome.storage.session.get([
    SESSION_KEYS.windowId,
    SESSION_KEYS.tabId,
    SESSION_KEYS.prompt,
  ]);
}

async function clearPopupIds() {
  await chrome.storage.session.remove([SESSION_KEYS.windowId, SESSION_KEYS.tabId]);
}

async function popupWindowStillOpen(windowId) {
  if (typeof windowId !== "number") return false;
  try {
    await chrome.windows.get(windowId);
    return true;
  } catch {
    return false;
  }
}

async function openOrReusePopup(url) {
  const state = await readSession();
  const existingWindowId = state[SESSION_KEYS.windowId];
  const existingTabId = state[SESSION_KEYS.tabId];

  if (
    (await popupWindowStillOpen(existingWindowId)) &&
    typeof existingTabId === "number"
  ) {
    try {
      await chrome.tabs.update(existingTabId, { url });
      await chrome.windows.update(existingWindowId, { focused: true });
      return { windowId: existingWindowId, tabId: existingTabId };
    } catch {
      await clearPopupIds();
    }
  }

  const created = await chrome.windows.create({
    url,
    type: "popup",
    width: POPUP_WIDTH,
    height: POPUP_HEIGHT,
    focused: true,
  });

  const tabId = created.tabs && created.tabs[0] ? created.tabs[0].id : undefined;
  if (typeof created.id !== "number" || typeof tabId !== "number") {
    throw new Error("Could not create the popup window.");
  }

  await chrome.storage.session.set({
    [SESSION_KEYS.windowId]: created.id,
    [SESSION_KEYS.tabId]: tabId,
  });

  return { windowId: created.id, tabId };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== "string") {
    return undefined;
  }

  if (message.type === "ask") {
    (async () => {
      if (!isAllowedAiModeUrl(message.url)) {
        sendResponse({ ok: false, error: "This page is not a Google AI Mode chat." });
        return;
      }

      const prompt = typeof message.prompt === "string" ? message.prompt.trim() : "";
      if (!prompt) {
        sendResponse({ ok: false, error: "The question was empty." });
        return;
      }

      const url = sanitizeAiModeUrl(message.url);
      await chrome.storage.session.set({
        [SESSION_KEYS.prompt]: {
          prompt,
          createdAt: Date.now(),
        },
      });

      try {
        await openOrReusePopup(url);
        sendResponse({ ok: true });
      } catch (error) {
        await chrome.storage.session.remove(SESSION_KEYS.prompt);
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : "Could not open the popup.",
        });
      }
    })();
    return true;
  }

  if (message.type === "ready") {
    (async () => {
      const tabId = sender.tab && sender.tab.id;
      if (typeof tabId !== "number") {
        sendResponse({ prompt: null, retry: false, isPopup: false });
        return;
      }

      const state = await readSession();
      const popupTabId = state[SESSION_KEYS.tabId];
      const pending = state[SESSION_KEYS.prompt];

      if (typeof popupTabId !== "number") {
        sendResponse({ prompt: null, retry: Boolean(pending), isPopup: false });
        return;
      }

      if (tabId !== popupTabId) {
        sendResponse({ prompt: null, retry: false, isPopup: false });
        return;
      }

      if (!pending || typeof pending.prompt !== "string") {
        sendResponse({ prompt: null, retry: false, isPopup: true });
        return;
      }

      await chrome.storage.session.remove(SESSION_KEYS.prompt);
      sendResponse({ prompt: pending.prompt, retry: false, isPopup: true });
    })();
    return true;
  }

  return undefined;
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  const state = await readSession();
  if (state[SESSION_KEYS.windowId] === windowId) {
    await chrome.storage.session.remove([
      SESSION_KEYS.windowId,
      SESSION_KEYS.tabId,
      SESSION_KEYS.prompt,
    ]);
  }
});

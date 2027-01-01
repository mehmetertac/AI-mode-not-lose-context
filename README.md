# AI Mode Ask in Popup

Unofficial Chrome extension for use with Google AI Mode. Highlight text in a chat, ask a follow-up, and read the answer in a separate popup window. The original tab stays where you were reading.

The popup reopens the same AI Mode chat URL, so the follow-up keeps the conversation context. No API key is required.

## Load the extension locally

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Choose this folder.

## Use it

1. Open a Google AI Mode chat (`udm=50`).
2. Highlight text in an answer.
3. Click **Ask in popup**.
4. Type a question and press Enter. Leave the box empty to ask `Explain this in more detail.`
5. The popup opens with the same chat and sends the question there.

A later highlight reuses the same popup window. Refreshing that popup does not send the question again.

If the chat box cannot be found, the popup shows the question and a **Copy question** button instead of sending.

## Notes

- Works on `https://www.google.com/search` AI Mode pages.
- Follow-up questions asked in the popup may later appear in the original chat after a refresh, because both windows use the same Google thread.
- Google can change the AI Mode page. If sending stops working, the copy fallback is the backup.
- This extension is not made by Google.

## Privacy

See [PRIVACY.md](PRIVACY.md) or [privacy.html](privacy.html).

The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

Google AI Mode is a trademark of Google LLC. Use of this trademark is subject to Google Permissions.

## Chrome Web Store package

See [STORE_LISTING.md](STORE_LISTING.md). The upload zip is built at `dist/ai-mode-ask-in-popup-1.0.0.zip`.

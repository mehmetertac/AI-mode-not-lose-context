# Chrome Web Store listing draft

Use these values in the Chrome Developer Dashboard. Do not upload this file in the extension zip.

## Package

Upload `dist/ai-mode-ask-in-popup-1.0.0.zip`.

## Store listing

**Name**

AI Mode Ask in Popup

**Summary** (from the manifest, 107 characters)

Ask about highlighted text for use with Google AI Mode, in a separate window, without losing chat position.

**Description**

Ask about highlighted text for use with Google AI Mode, without losing your place in the original chat.

Highlight a passage in an AI Mode answer, click Ask in popup, and type a follow-up question. Leave the box empty to ask for a more detailed explanation. The extension reopens the same AI Mode chat in a separate popup window and sends the question there, so the follow-up keeps the conversation context.

The original tab stays where you were reading. A later highlight reuses the same popup window. Refreshing that popup does not send the question again.

How to use it:
1. Open a Google AI Mode chat.
2. Highlight text in an answer.
3. Click Ask in popup.
4. Type a question, or leave the box empty.
5. Read the answer in the popup.

Notes:
- Works on www.google.com AI Mode chats.
- Follow-up questions asked in the popup may later appear in the original chat after a refresh, because both windows use the same Google thread.
- If the chat box cannot be found, the popup shows the question and a Copy question button instead of sending.
- This extension is unofficial and is not made by Google.
- No API key is required.

Google AI Mode is a trademark of Google LLC. Use of this trademark is subject to Google Permissions.

**Category**

Productivity

**Language**

English

**Homepage URL**

After GitHub Pages is enabled:
https://mehmetertac.github.io/AI-mode-not-lose-context/

Until then, the repository URL can be used:
https://github.com/mehmetertac/AI-mode-not-lose-context

**Support URL**

https://github.com/mehmetertac/AI-mode-not-lose-context/issues

## Privacy

**Single purpose**

Let the user ask a follow-up question about highlighted text in a Google AI Mode chat, and show the answer in a separate popup window so the original chat and scroll position stay in place.

**Permission justifications**

- `storage`: Stores the pending question and the popup window and tab IDs in session storage so the popup can send the question once, and so a refresh does not send it again.
- Host permission `https://www.google.com/search*`: Needed to show the Ask in popup button on Google AI Mode chat pages, read the text the user highlights, and reopen that same chat URL in the popup.

**Data usage**

The extension handles website content and the current AI Mode page URL, only to provide the ask-in-popup feature.

- Personally identifiable information: No
- Health information: No
- Financial and payment information: No
- Authentication information: No
- Personal communications: Yes, only the highlighted chat text and the follow-up question the user chooses to send back into the same Google AI Mode chat
- Location: No
- Web history: Yes, only the current Google AI Mode chat URL, used to reopen the same thread in the popup
- User activity: No
- Website content: Yes, the text the user highlights on the AI Mode answer

Certify:
- Data is not sold to third parties
- Data is not used or transferred for purposes unrelated to the item's single purpose
- Data is not used or transferred to determine creditworthiness or for lending purposes

**Privacy policy URL**

After GitHub Pages is enabled:
https://mehmetertac.github.io/AI-mode-not-lose-context/privacy.html

## Distribution

- Free
- All regions, unless you want to limit countries
- Public listing

## Test instructions

The reviewer needs to be signed in to Google.

1. Open a Google AI Mode chat on https://www.google.com/search with `udm=50`.
2. Highlight text in an answer.
3. Click **Ask in popup**.
4. Type a question, or leave the box empty, and click **Ask**.
5. Confirm a popup window opens with the same chat and sends the question.
6. Confirm the original tab stays on the same reading position.
7. Open a normal Google results page, such as https://www.google.com/search?q=weather, highlight text, and confirm **Ask in popup** does not appear.

No test account credentials are required beyond the reviewer's own Google sign-in.

## Screenshots still needed

Capture 1280x800 screenshots of:

1. Highlighted AI Mode text with the **Ask in popup** button
2. The question box next to the highlight
3. The popup answering the follow-up
4. The original tab still on the same reading position

## Before submit

1. Enable 2-Step Verification on the publisher Google account.
2. Register the Chrome Web Store developer account and pay the one-time fee.
3. Push this repository and enable GitHub Pages so the homepage and privacy policy URLs are public.
4. Reload the unpacked extension and retest the ask flow.
5. Upload the zip, fill the listing, and submit for review.

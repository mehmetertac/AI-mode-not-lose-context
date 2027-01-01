# Privacy Policy for AI Mode Ask in Popup

Last updated: January 1, 2027

AI Mode Ask in Popup is an unofficial Chrome extension for use with Google AI Mode. This policy explains what information the extension handles and how that information is used.

## What the extension does

When you highlight text in a Google AI Mode chat and choose **Ask in popup**, the extension opens the same AI Mode chat in a separate popup window and sends your follow-up question there. The original tab stays where you were reading.

## Information the extension handles

The extension handles only the information needed for that feature:

- The text you highlight on a Google AI Mode answer
- The question you type, or the default question `Explain this in more detail.` if you leave the box empty
- The current Google AI Mode chat URL, so the popup can reopen the same thread
- Temporary Chrome session data: the pending question, and the popup window and tab IDs

If the question cannot be sent automatically, you can copy it to the clipboard with **Copy question**.

## How the information is used

The highlighted text and question are used only to build the follow-up prompt and send it to the same Google AI Mode chat in the popup. Google then handles that chat under Google’s own terms and privacy policy.

The extension does not send this information to the developer. It does not use analytics, advertising, or an account system.

## Where the information is stored

The pending question and popup IDs are stored in `chrome.storage.session` on your device. That session data is removed after the popup receives the question, or when the popup window is closed.

The extension does not keep a history of your highlights or questions after that handover.

## Sharing

The extension does not sell, rent, or share your information with the developer or with third parties for advertising or any unrelated purpose.

The follow-up prompt is entered into Google AI Mode in your own browser, because that is the feature you asked for.

## Limited Use

The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/policies), including the Limited Use requirements.

## Contact

Questions about this policy can be sent through the project repository:
https://github.com/mehmetertac/AI-mode-not-lose-context

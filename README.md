# Site Blocker — Firefox port

Firefox port of the Chromium Site Blocker extension.

## Features
- Add and remove blocked domains from the popup.
- Persist the list with `browser.storage.local`.
- Block the domain and all its subdomains.
- Redirect top-level navigations to `blocked.html`.

## Install temporarily (development)
1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Select **Load Temporary Add-on…**.
3. Select this folder's `manifest.json`.
4. Open the extension popup and add a domain such as `example.com`.

Temporary add-ons are removed when Firefox closes. For permanent installation,
the extension must be packaged and signed by Mozilla (or installed through an
appropriate managed/developer setup).

## Notes
- The Firefox background script uses `webRequest` with blocking permission.
- This port intentionally does not include the original Chromium `rules.json`
  or content script because request blocking and redirection are handled by
  `background.js`.

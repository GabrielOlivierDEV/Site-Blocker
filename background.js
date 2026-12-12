/*
 * Site Blocker — Firefox background script
 * Redirects top-level navigations to domains stored in browser.storage.local.
 */

let blockedSites = [];

function normalizeHostname(value) {
  try {
    let input = String(value || "").trim();
    if (!input) return null;

    // Accept domains, full URLs, and inputs such as example.com/*.
    input = input.replace(/^\*\:\/\//i, "https://");
    input = input.replace(/\/\*.*$/, "");
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) {
      input = `https://${input}`;
    }

    const hostname = new URL(input).hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/\.$/, "");

    if (!hostname || hostname.includes(" ") || !hostname.includes(".")) {
      return null;
    }
    return hostname;
  } catch {
    return null;
  }
}

function isBlocked(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  return blockedSites.some((domain) =>
    host === domain || host.endsWith(`.${domain}`)
  );
}

async function loadBlockedSites() {
  const result = await browser.storage.local.get("blockedSites");
  blockedSites = Array.isArray(result.blockedSites)
    ? result.blockedSites.map(normalizeHostname).filter(Boolean)
    : [];
}

// Register synchronously so Firefox can use the blocking listener.
browser.webRequest.onBeforeRequest.addListener(
  (details) => {
    try {
      const hostname = new URL(details.url).hostname;
      if (isBlocked(hostname)) {
        return { redirectUrl: browser.runtime.getURL("blocked.html") };
      }
    } catch (error) {
      console.error("[Site Blocker] Could not inspect URL:", error);
    }
    return {};
  },
  { urls: ["<all_urls>"], types: ["main_frame"] },
  ["blocking"]
);

browser.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.blockedSites) {
    const next = changes.blockedSites.newValue;
    blockedSites = Array.isArray(next)
      ? next.map(normalizeHostname).filter(Boolean)
      : [];
  }
});

// Populate the in-memory list when the background context starts.
loadBlockedSites().catch((error) => {
  console.error("[Site Blocker] Could not load blocked sites:", error);
});

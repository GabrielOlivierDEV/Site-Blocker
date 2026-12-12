const siteInput = document.getElementById("siteInput");
const addBtn = document.getElementById("addBtn");
const siteList = document.getElementById("siteList");
const message = document.getElementById("message");

function normalizeDomain(value) {
  try {
    let input = value.trim();
    if (!input) return null;

    input = input.replace(/\/\*.*$/, "");
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) {
      input = `https://${input}`;
    }

    const hostname = new URL(input).hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/\.$/, "");

    if (!hostname || !hostname.includes(".") || hostname.includes(" ")) {
      return null;
    }
    return hostname;
  } catch {
    return null;
  }
}

async function getSites() {
  const result = await browser.storage.local.get("blockedSites");
  return Array.isArray(result.blockedSites) ? result.blockedSites : [];
}

function renderList(sites) {
  siteList.replaceChildren();

  if (sites.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No blocked sites yet.";
    siteList.appendChild(empty);
    return;
  }

  sites.forEach((site, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = site;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "X";
    removeButton.className = "remove";
    removeButton.setAttribute("aria-label", `Remove ${site}`);
    removeButton.addEventListener("click", () => removeSite(index));

    item.append(label, removeButton);
    siteList.appendChild(item);
  });
}

async function loadSites() {
  try {
    renderList(await getSites());
  } catch (error) {
    showMessage("Could not load the blocked sites.");
    console.error("[Site Blocker]", error);
  }
}

function showMessage(text = "") {
  message.textContent = text;
}

async function addSite() {
  const normalized = normalizeDomain(siteInput.value);
  if (!normalized) {
    showMessage("Enter a valid domain, e.g. example.com.");
    return;
  }

  try {
    const sites = await getSites();
    if (sites.includes(normalized)) {
      showMessage("This site is already blocked.");
      return;
    }

    sites.push(normalized);
    await browser.storage.local.set({ blockedSites: sites });
    siteInput.value = "";
    showMessage("");
    renderList(sites);
  } catch (error) {
    showMessage("Could not save this site.");
    console.error("[Site Blocker]", error);
  }
}

async function removeSite(index) {
  try {
    const sites = await getSites();
    if (index < 0 || index >= sites.length) return;
    sites.splice(index, 1);
    await browser.storage.local.set({ blockedSites: sites });
    showMessage("");
    renderList(sites);
  } catch (error) {
    showMessage("Could not remove this site.");
    console.error("[Site Blocker]", error);
  }
}

addBtn.addEventListener("click", addSite);
siteInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addSite();
  }
});

browser.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.blockedSites) {
    loadSites();
  }
});

loadSites();

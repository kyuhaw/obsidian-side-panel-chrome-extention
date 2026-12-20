const PANEL_PATH = "panel.html";

async function configureTabPanel(tabId) {
  if (!Number.isInteger(tabId)) return;

  try {
    // A tab-specific panel gives each page its own open/closed state.
    await chrome.sidePanel.setOptions({ tabId, path: PANEL_PATH, enabled: true });
  } catch (error) {
    console.warn(`Could not configure the side panel for tab ${tabId}:`, error);
  }
}

async function configureExistingTabs() {
  try {
    const tabs = await chrome.tabs.query({});
    await Promise.all(tabs.map((tab) => configureTabPanel(tab.id)));
  } catch (error) {
    console.warn("Could not configure side panels for existing tabs:", error);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  // Chrome handles the toolbar click directly, preserving its user gesture
  // and toggling the panel independently for each tab.
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error("Could not configure the extension button:", error));

  void configureExistingTabs();
});

chrome.runtime.onStartup.addListener(() => {
  void configureExistingTabs();
});

chrome.tabs.onCreated.addListener((tab) => {
  void configureTabPanel(tab.id);
});

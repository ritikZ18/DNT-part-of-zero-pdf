chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "DNT_TOGGLE_READER" });
  } catch {
    // Restricted browser pages do not allow content scripts.
  }
});

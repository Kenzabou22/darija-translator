chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'translate-darija',
    title: 'Traduire en Darija : "%s"',
    contexts: ['selection']
  });
  // Clicking the toolbar icon opens the side panel
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'translate-darija') return;
  // open() must be called synchronously inside the user gesture
  chrome.sidePanel.open({ windowId: tab.windowId });
  chrome.storage.session.set({ pendingText: info.selectionText, ts: Date.now() });
});

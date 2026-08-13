/* PlayRate — Background Service Worker */

chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  chrome.tabs.sendMessage(tab.id, { type: 'command', command });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'getSpeed') {
    const hostname = msg.hostname;
    chrome.storage.local.get(['sitePrefs', 'globalSpeed'], (data) => {
      const sitePrefs = data.sitePrefs || {};
      const globalSpeed = data.globalSpeed || 1;
      const speed = sitePrefs[hostname] ?? globalSpeed;
      sendResponse({ speed });
    });
    return true;
  }

  if (msg.type === 'setSpeed') {
    const { hostname, speed, perSite } = msg;
    chrome.storage.local.get(['sitePrefs', 'globalSpeed'], (data) => {
      const sitePrefs = data.sitePrefs || {};
      if (perSite) {
        sitePrefs[hostname] = speed;
        chrome.storage.local.set({ sitePrefs });
      } else {
        delete sitePrefs[hostname];
        chrome.storage.local.set({ globalSpeed: speed, sitePrefs });
      }
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type === 'clearSitePref') {
    chrome.storage.local.get(['sitePrefs'], (data) => {
      const sitePrefs = data.sitePrefs || {};
      delete sitePrefs[msg.hostname];
      chrome.storage.local.set({ sitePrefs });
      sendResponse({ ok: true });
    });
    return true;
  }
});

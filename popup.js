/* PlayRate — Popup Script */
(() => {
  'use strict';

  const speedNum = document.getElementById('speedNum');
  const speedSlider = document.getElementById('speedSlider');
  const mediaNum = document.getElementById('mediaNum');
  const siteHost = document.getElementById('siteHost');
  const presetBtns = document.querySelectorAll('.preset-btn');

  let currentSpeed = 1;
  let tabId = null;

  /* ── Helpers ── */
  function updateUI(speed) {
    currentSpeed = speed;
    speedNum.textContent = speed.toFixed(2);
    speedSlider.value = Math.min(4, speed);

    presetBtns.forEach(btn => {
      btn.classList.toggle('active', parseFloat(btn.dataset.speed) === speed);
    });
  }

  function sendSpeed(speed) {
    speed = Math.max(0.25, Math.min(16, speed));
    updateUI(speed);
    if (tabId) {
      chrome.tabs.sendMessage(tabId, { type: 'setSpeedDirect', speed });
    }
  }

  /* ── Init ── */
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    tabId = tabs[0].id;

    try {
      const url = new URL(tabs[0].url);
      siteHost.textContent = url.hostname;
    } catch { siteHost.textContent = '—'; }

    // Get current status from content script
    chrome.tabs.sendMessage(tabId, { type: 'getStatus' }, (resp) => {
      if (chrome.runtime.lastError || !resp) {
        // No content script or no media
        mediaNum.textContent = '0';
        return;
      }
      updateUI(resp.speed || 1);
      mediaNum.textContent = resp.mediaCount || 0;
    });

    // Also try scripting to count media
    chrome.scripting?.executeScript?.({
      target: { tabId },
      func: () => document.querySelectorAll('video, audio').length
    }).then(results => {
      if (results?.[0]?.result != null) {
        mediaNum.textContent = results[0].result;
      }
    }).catch(() => {});
  });

  /* ── Slider ── */
  speedSlider.addEventListener('input', () => {
    sendSpeed(parseFloat(speedSlider.value));
  });

  /* ── Presets ── */
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sendSpeed(parseFloat(btn.dataset.speed));
    });
  });

  /* ── Buttons ── */
  document.getElementById('btnSlower').addEventListener('click', () => {
    sendSpeed(currentSpeed - 0.25);
  });

  document.getElementById('btnFaster').addEventListener('click', () => {
    sendSpeed(currentSpeed + 0.25);
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    sendSpeed(1);
  });
})();

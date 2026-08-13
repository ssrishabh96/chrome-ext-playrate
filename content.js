/* PlayRate — Content Script */
(() => {
  'use strict';

  const STEP = 0.25;
  const MIN_SPEED = 0.25;
  const MAX_SPEED = 16;
  const BADGE_TIMEOUT = 1500;

  let currentSpeed = 1;
  let badgeEl = null;
  let badgeTimer = null;

  const hostname = location.hostname;

  /* ── Badge overlay ── */
  function showBadge(speed) {
    if (!badgeEl) {
      badgeEl = document.createElement('div');
      badgeEl.id = 'playrate-badge';
      const s = badgeEl.style;
      s.position = 'fixed';
      s.top = '16px';
      s.left = '50%';
      s.transform = 'translateX(-50%)';
      s.zIndex = '2147483647';
      s.background = 'rgba(0,0,0,0.82)';
      s.color = '#fff';
      s.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      s.fontSize = '18px';
      s.fontWeight = '700';
      s.padding = '8px 20px';
      s.borderRadius = '8px';
      s.pointerEvents = 'none';
      s.transition = 'opacity 0.25s ease';
      s.boxShadow = '0 4px 16px rgba(0,0,0,0.35)';
      document.documentElement.appendChild(badgeEl);
    }
    badgeEl.textContent = speed.toFixed(2) + '×';
    badgeEl.style.opacity = '1';

    clearTimeout(badgeTimer);
    badgeTimer = setTimeout(() => {
      if (badgeEl) badgeEl.style.opacity = '0';
    }, BADGE_TIMEOUT);
  }

  /* ── Apply speed to all media ── */
  function applySpeed(speed) {
    currentSpeed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
    const mediaEls = document.querySelectorAll('video, audio');
    mediaEls.forEach(el => { el.playbackRate = currentSpeed; });
    showBadge(currentSpeed);

    // Persist per-site
    chrome.runtime.sendMessage({
      type: 'setSpeed',
      hostname,
      speed: currentSpeed,
      perSite: true
    }).catch(() => {});
  }

  /* ── Observer: catch dynamically-added media ── */
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.tagName === 'VIDEO' || node.tagName === 'AUDIO') {
          node.playbackRate = currentSpeed;
        }
        const nested = node.querySelectorAll?.('video, audio');
        if (nested) nested.forEach(el => { el.playbackRate = currentSpeed; });
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  /* ── Init: load saved speed ── */
  chrome.runtime.sendMessage({ type: 'getSpeed', hostname }, (resp) => {
    if (chrome.runtime.lastError) return;
    if (resp?.speed && resp.speed !== 1) {
      applySpeed(resp.speed);
    } else {
      currentSpeed = resp?.speed || 1;
    }
  });

  /* ── Keyboard shortcuts (in-page fallback) ── */
  document.addEventListener('keydown', (e) => {
    // Only trigger if no input is focused
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;

    // D key = faster, S key = slower, R key = reset (when no modifier or just shift)
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        applySpeed(currentSpeed + STEP);
        return;
      }
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        applySpeed(currentSpeed - STEP);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        applySpeed(1);
        return;
      }
    }
  });

  /* ── Message listener for popup and commands ── */
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'command') {
      switch (msg.command) {
        case 'speed-up': applySpeed(currentSpeed + STEP); break;
        case 'speed-down': applySpeed(currentSpeed - STEP); break;
        case 'speed-reset': applySpeed(1); break;
      }
    }
    if (msg.type === 'setSpeedDirect') {
      applySpeed(msg.speed);
    }
    if (msg.type === 'getStatus') {
      const mediaCount = document.querySelectorAll('video, audio').length;
      return { speed: currentSpeed, mediaCount, hostname };
    }
  });
})();

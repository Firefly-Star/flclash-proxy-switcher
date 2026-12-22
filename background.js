const DEFAULT_CONFIG = {
  mode: 'system', // 'direct' | 'flclash' | 'system'
  host: '127.0.0.1',
  port: 7890,
  scheme: 'http', // 'http' | 'socks5'
  bypassList: ['localhost', '127.0.0.1', '::1', '<local>']
};

const BADGE_MAP = {
  flclash: { text: '7890', color: '#7C5CFF' },
  direct: { text: 'DIR', color: '#10B981' },
  system: { text: 'SYS', color: '#64748B' }
};

async function getConfig() {
  const stored = await chrome.storage.local.get(DEFAULT_CONFIG);
  return { ...DEFAULT_CONFIG, ...stored };
}

function buildProxyConfig(cfg) {
  if (cfg.mode === 'direct') {
    return { mode: 'direct' };
  }
  if (cfg.mode === 'flclash') {
    return {
      mode: 'fixed_servers',
      rules: {
        singleProxy: {
          scheme: cfg.scheme || 'http',
          host: cfg.host || '127.0.0.1',
          port: Number(cfg.port) || 7890
        },
        bypassList: Array.isArray(cfg.bypassList) ? cfg.bypassList : DEFAULT_CONFIG.bypassList
      }
    };
  }
  return { mode: 'system' };
}

async function applyProxy(cfg) {
  const proxyConfig = buildProxyConfig(cfg);
  await chrome.proxy.settings.set({
    value: proxyConfig,
    scope: 'regular'
  });

  const badge = BADGE_MAP[cfg.mode] || BADGE_MAP.system;
  const badgeText = cfg.mode === 'flclash' ? String(cfg.port || 7890).slice(0, 4) : badge.text;
  await chrome.action.setBadgeText({ text: badgeText });
  await chrome.action.setBadgeBackgroundColor({ color: badge.color });
}

chrome.runtime.onInstalled.addListener(async () => {
  const cfg = await getConfig();
  await chrome.storage.local.set(cfg);
  await applyProxy(cfg);
});

chrome.runtime.onStartup.addListener(async () => {
  const cfg = await getConfig();
  await applyProxy(cfg);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'GET_STATE') {
    Promise.all([
      getConfig(),
      chrome.proxy.settings.get({ incognito: false })
    ])
      .then(([cfg, current]) => sendResponse({ ok: true, config: cfg, current }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (message?.type === 'SET_CONFIG') {
    (async () => {
      const prev = await getConfig();
      const next = { ...prev, ...message.payload };
      await chrome.storage.local.set(next);
      await applyProxy(next);
      const current = await chrome.proxy.settings.get({ incognito: false });
      sendResponse({ ok: true, config: next, current });
    })().catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }
});

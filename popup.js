const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const proxyPill = document.getElementById('proxyPill');
const schemeInput = document.getElementById('schemeInput');
const hostInput = document.getElementById('hostInput');
const portInput = document.getElementById('portInput');
const saveBtn = document.getElementById('saveBtn');
const modeButtons = document.querySelectorAll('.mode-btn');

let currentConfig = null;

function render(config, current) {
  currentConfig = config;
  proxyPill.textContent = `${config.host}:${config.port}`;
  schemeInput.value = config.scheme || 'http';
  hostInput.value = config.host || '127.0.0.1';
  portInput.value = config.port || 7890;

  modeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === config.mode);
  });

  statusDot.className = `dot ${config.mode}`;
  if (config.mode === 'flclash') {
    statusText.textContent = `当前：FlClash (${config.scheme.toUpperCase()} ${config.host}:${config.port})`;
  } else if (config.mode === 'direct') {
    statusText.textContent = '当前：强制直连 (Direct)';
  } else {
    statusText.textContent = '当前：跟随系统代理 (System)';
  }

  if (current?.levelOfControl && current.levelOfControl !== 'controlled_by_this_extension' && current.levelOfControl !== 'controllable_by_this_extension') {
    statusText.textContent += ' · 受其他策略/插件控制';
  }
}

async function sendMessage(msg) {
  return chrome.runtime.sendMessage(msg);
}

async function init() {
  const res = await sendMessage({ type: 'GET_STATE' });
  if (res?.ok) {
    render(res.config, res.current);
  } else {
    statusText.textContent = `读取失败: ${res?.error || '未知错误'}`;
  }
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', async () => {
    const mode = btn.dataset.mode;
    const res = await sendMessage({
      type: 'SET_CONFIG',
      payload: { mode }
    });
    if (res?.ok) {
      render(res.config, res.current);
    }
  });
});

saveBtn.addEventListener('click', async () => {
  const port = Number(portInput.value) || 7890;
  const host = hostInput.value.trim() || '127.0.0.1';
  const scheme = schemeInput.value || 'http';

  const res = await sendMessage({
    type: 'SET_CONFIG',
    payload: {
      scheme,
      host,
      port,
      mode: currentConfig?.mode === 'flclash' ? 'flclash' : currentConfig?.mode || 'flclash'
    }
  });
  if (res?.ok) {
    render(res.config, res.current);
    saveBtn.textContent = '已保存';
    setTimeout(() => {
      saveBtn.textContent = '保存并应用';
    }, 1000);
  }
});

init();

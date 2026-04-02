import { loadConfig, saveConfig } from './notion.js';

const tokenEl = document.querySelector('#token');
const databaseIdEl = document.querySelector('#databaseId');
const saveConfigBtn = document.querySelector('#saveConfigBtn');
const statusEl = document.querySelector('#status');

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.classList.toggle('ok', !isError);
  statusEl.classList.toggle('err', isError);
};

const hydrate = async () => {
  const config = await loadConfig();
  tokenEl.value = config.token;
  databaseIdEl.value = config.databaseId;
};

saveConfigBtn.addEventListener('click', async () => {
  const token = tokenEl.value.trim();
  const databaseId = databaseIdEl.value.trim();

  if (!token || !databaseId) {
    setStatus('Token 和 Database ID 不能为空。', true);
    return;
  }

  await saveConfig({ token, databaseId });
  setStatus('配置已保存。');
});

hydrate();

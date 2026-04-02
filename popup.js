import { createNotionPage, loadConfig } from './notion.js';

const statusEl = document.querySelector('#status');
const saveBtn = document.querySelector('#saveBtn');
const openOptionsBtn = document.querySelector('#openOptionsBtn');

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.classList.toggle('ok', !isError);
  statusEl.classList.toggle('err', isError);
};

openOptionsBtn.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

saveBtn.addEventListener('click', async () => {
  saveBtn.disabled = true;
  setStatus('正在保存...');

  try {
    const { token, databaseId } = await loadConfig();
    if (!token || !databaseId) {
      throw new Error('请先在配置页填写 Token 和 Database ID。');
    }

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url || !tab?.title) {
      throw new Error('无法读取当前页面信息。');
    }

    const result = await createNotionPage({
      token,
      databaseId,
      title: tab.title,
      url: tab.url
    });

    setStatus(`✅ 已写入 Notion（可在 Notion 打开：${result.pageUrl}）`);
  } catch (error) {
    setStatus(`❌ ${error.message}`, true);
  } finally {
    saveBtn.disabled = false;
  }
});

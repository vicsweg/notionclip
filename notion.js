const NOTION_VERSION = '2022-06-28';

const normalizeDatabaseId = (id) => {
  const cleaned = id.replace(/-/g, '').trim();
  if (!/^[0-9a-fA-F]{32}$/.test(cleaned)) {
    return null;
  }
  return `${cleaned.slice(0, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}-${cleaned.slice(16, 20)}-${cleaned.slice(20)}`;
};

export const createNotionPage = async ({ token, databaseId, title, url }) => {
  const normalizedDatabaseId = normalizeDatabaseId(databaseId);
  if (!normalizedDatabaseId) {
    throw new Error('Database ID 格式不正确。');
  }

  const response = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      parent: {
        database_id: normalizedDatabaseId
      },
      properties: {
        标题: {
          title: [
            {
              type: 'text',
              text: {
                content: title
              }
            }
          ]
        },
        链接: {
          url
        }
      }
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload.message || '写入 Notion 失败';
    throw new Error(message);
  }

  return payload;
};

export const loadConfig = async () =>
  new Promise((resolve) => {
    chrome.storage.sync.get(['token', 'databaseId'], (result) => {
      resolve({
        token: result.token || '',
        databaseId: result.databaseId || ''
      });
    });
  });

export const saveConfig = async ({ token, databaseId }) =>
  new Promise((resolve) => {
    chrome.storage.sync.set({ token: token.trim(), databaseId: databaseId.trim() }, resolve);
  });

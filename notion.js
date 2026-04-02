const NOTION_VERSION = '2022-06-28';

const extractDatabaseId = (value) => {
  const input = value.trim();
  if (!input) {
    return null;
  }

  const compactMatch = input.match(/[0-9a-fA-F]{32}/);
  if (compactMatch) {
    return compactMatch[0];
  }

  const dashedMatch = input.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
  if (dashedMatch) {
    return dashedMatch[0].replace(/-/g, '');
  }

  return null;
};

const normalizeDatabaseId = (value) => {
  const compact = extractDatabaseId(value);
  if (!compact) {
    return null;
  }

  return `${compact.slice(0, 8)}-${compact.slice(8, 12)}-${compact.slice(12, 16)}-${compact.slice(16, 20)}-${compact.slice(20)}`;
};

const notionRequest = async ({ token, path, method = 'GET', body }) => {
  const response = await fetch(`https://api.notion.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload.message || 'Notion API 调用失败';
    throw new Error(message);
  }

  return payload;
};

const pickPropertyName = (properties, type, preferredNames = []) => {
  for (const name of preferredNames) {
    if (properties[name]?.type === type) {
      return name;
    }
  }

  const firstMatch = Object.entries(properties).find(([, schema]) => schema.type === type);
  return firstMatch?.[0] || null;
};

const buildPageProperties = (database, title, url) => {
  const properties = database.properties || {};

  const titlePropName = pickPropertyName(properties, 'title', ['标题', 'Title', '名称', 'Name']);
  if (!titlePropName) {
    throw new Error('数据库中没有 Title 类型属性，无法写入标题。');
  }

  const urlPropName = pickPropertyName(properties, 'url', ['链接', 'URL', '网址']);

  const pageProperties = {
    [titlePropName]: {
      title: [
        {
          type: 'text',
          text: {
            content: title
          }
        }
      ]
    }
  };

  if (urlPropName) {
    pageProperties[urlPropName] = {
      url
    };
  }

  const datePropName = pickPropertyName(properties, 'date', ['日期', 'Date']);
  if (datePropName) {
    pageProperties[datePropName] = {
      date: {
        start: new Date().toISOString().slice(0, 10)
      }
    };
  }

  return { pageProperties, urlPropName, datePropName };
};

export const createNotionPage = async ({ token, databaseId, title, url }) => {
  const normalizedDatabaseId = normalizeDatabaseId(databaseId);
  if (!normalizedDatabaseId) {
    throw new Error('Database ID 不合法：支持 32/36 位 ID，或完整 Notion 数据库链接。');
  }

  const database = await notionRequest({
    token,
    path: `/v1/databases/${normalizedDatabaseId}`
  });

  const { pageProperties, urlPropName, datePropName } = buildPageProperties(database, title, url);

  const page = await notionRequest({
    token,
    path: '/v1/pages',
    method: 'POST',
    body: {
      parent: {
        database_id: normalizedDatabaseId
      },
      properties: pageProperties
    }
  });

  return {
    pageUrl: page.url,
    mappedFields: {
      title: Object.keys(pageProperties).find((key) => pageProperties[key].title),
      url: urlPropName,
      date: datePropName
    }
  };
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

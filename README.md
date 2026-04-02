# notionclip

一个极简 Chrome 插件：把当前浏览器页面（例如微信公众号文章）的**标题**和**链接**一键写入 Notion 数据库。

## 功能

- 一键获取当前标签页标题和 URL
- 写入 Notion 数据库字段：`标题`（Title）和 `链接`（URL）
- 本地保存 Notion 配置（`Token`、`Database ID`）

## 目录结构

- `manifest.json`：扩展配置（MV3）
- `popup.html` + `popup.js`：点击插件图标后的一键保存面板
- `options.html` + `options.js`：配置页（保存 Token/Database ID）
- `notion.js`：Notion API 调用与配置存储逻辑
- `styles.css`：基础样式

## 使用步骤

1. 在 Notion 创建 Integration 并复制 `Internal Integration Token`。
2. 把你的数据库分享给该 Integration（否则会无权限写入）。
3. 确认数据库至少有两个属性：
   - `标题`（Title 类型）
   - `链接`（URL 类型）
4. 在 Chrome 打开 `chrome://extensions`，启用“开发者模式”。
5. 点击“加载已解压的扩展程序”，选择本项目目录。
6. 打开插件的“配置”页面，填写 Token 和 Database ID 并保存。
7. 打开任意公众号文章页面，点击插件按钮 -> “保存当前页面”。

## 常见问题

- 提示 `Database ID 格式不正确`：请检查是否为 32 位十六进制 ID（可带或不带连字符）。
- 提示无权限：确认数据库已共享给 Integration。
- 字段名不匹配：当前代码写死为 `标题` 和 `链接`，如你的数据库字段名不同，请在 `notion.js` 里修改 `properties` 对应键名。

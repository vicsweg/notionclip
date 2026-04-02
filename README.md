# notionclip

一个极简 Chrome 插件：把当前浏览器页面（例如微信公众号文章）的**标题**和**链接**一键写入 Notion 数据库。

## 功能

- 一键获取当前标签页标题和 URL
- 自动读取数据库 schema，映射 Title / URL（不再强依赖固定字段名）
- 若数据库存在 `日期`（Date）字段，自动填写今天日期（方便“今日资讯”视图可见）
- 配置支持粘贴 Database ID 或完整 Notion 数据库链接

## 目录结构

- `manifest.json`：扩展配置（MV3）
- `popup.html` + `popup.js`：点击插件图标后的一键保存面板
- `options.html` + `options.js`：配置页（保存 Token/Database ID）
- `notion.js`：Notion API 调用、字段自动匹配、配置存储逻辑
- `styles.css`：基础样式

## 使用步骤

1. 在 Notion 创建 Integration 并复制 `Internal Integration Token`。
2. 把你的数据库分享给该 Integration（否则会无权限写入）。
3. 在 Chrome 打开 `chrome://extensions`，启用“开发者模式”。
4. 点击“加载已解压的扩展程序”，选择本项目目录。
5. 打开插件“配置”页，填写 Token 与 Database ID（支持直接贴数据库链接）。
6. 打开公众号文章，点击插件按钮 -> “保存当前页面”。

## 为什么会“显示成功但数据库里看不到”？

常见原因：你看到的是某个过滤视图（例如“今日资讯”），这个视图要求 `日期 = 今天`。此前版本没有写入日期，页面可能被创建到了数据库里，但被过滤掉。

当前版本已改为：如果数据库里有 Date 类型字段（优先 `日期` / `Date`），会自动填入今天日期，减少“写入成功但列表不可见”的情况。

## 常见问题

- 提示无权限：确认数据库已共享给 Integration。
- 提示无法写入标题：数据库缺少 Title 类型属性。
- 仍看不到数据：请切换到“全部”视图确认是否有额外筛选条件。

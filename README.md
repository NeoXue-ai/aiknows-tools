# AIknows Tools

AI 工具发现目录。公开站点使用 Next.js；工具内容由 Git 管理，运行时不需要数据库、站内账户或审核后台。

## 开发

需要 Node.js 22 和 pnpm 10。

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev --port 3010
```

`pnpm dev` 启动前生成目录，开发期间自动监听 `content/tools`。不使用此开发入口时，修改内容后运行 `pnpm catalog:build`。

```sh
pnpm check       # 生成目录、校验、测试、类型检查和格式检查
pnpm build       # 校验并生成内容，再构建全部公开页面
pnpm start --port 3010
```

## 修改入口

| 修改内容 | 位置 |
| --- | --- |
| 工具信息、详情、编辑点评和 FAQ | `content/tools/<slug>.json` |
| 大类、子分类、跨类关系及分类名称 | `features/catalog/taxonomy.ts` |
| 公开数据类型、查询与排序 | `features/catalog/types.ts`、`query.ts` |
| 服务端内容读取 | `features/catalog/server.ts` |
| 搜索索引加载 | `features/catalog/browser.ts` |
| 工具详情 SEO | `features/catalog/seo.ts` |
| 页面布局 | `app/`、`components/` |
| 投稿入口 | `SUBMISSION_URL`、`CORRECTIONS_URL` |
| 投稿转内容 PR | `.github/workflows/submission.yml`、`scripts/catalog/submission.ts` |

`content/tools` 是唯一可编辑的工具来源。`.catalog/` 与 `public/catalog/` 都是构建产物，不提交，不手动修改。每个工具文件的文件名必须等于稳定 slug；不要随意改 slug，否则已有链接会失效。

新工具可复制已有文件、修改字段后运行 `pnpm check`。未知字段会拒绝；未确认的发布时间用 `null`，不会补造导入时间。新增子分类时更新集中分类表及 Issue 模板说明。

## 投稿与发布

当前已暂停接收新工具投稿与收录更正：本仓库的 GitHub Issues 和自动投稿工作流（`Prepare accepted tool for review`）均已停用，站内 `/submit` 与 `/contact` 页面已显示暂停提示并隐藏显眼投稿入口。

如需日后恢复投稿，可在 GitHub 仓库设置中重新开启 Issues、启用 `.github/workflows/submission.yml` 工作流，并还原相关页面入口。

历史投稿流程说明：编辑确认工具 Issue 后添加 `catalog:accepted` 标签，工作流会校验格式和重复记录、运行检查与生产构建并创建内容 PR；人工审核并合并后，现有 Vercel Git 部署重新构建站点。`hello@aiknows.tools` 继续用于一般联系。

## 架构与迁移

详见 [架构说明](docs/architecture/catalog.md) 和 [迁移核对报告](docs/architecture/migration-audit.json)。

保留 `supabase/` 中的历史数据库结构用于追溯；应用不再连接它。本次迁移没有删除远程工具、投稿、用户或日志数据。旧 `/login` 和 `/admin/*` 跳到投稿说明，旧写入 API 与 OAuth 接口返回 `410 Gone`。

# 协作规范

## 开始

需要 Node 18.18+。Windows 上如果 PowerShell 禁止运行 `.ps1`，用 `npm.cmd`。

```bash
git clone git@github.com:PiGodzyh/Essay-Judge.git
cd Essay-Judge
npm install
npm run dev
```

线上测试页是 `docs/index.html`，纯静态，改完直接提交即可。

## 分支与发布

- `main`：开发分支，push 后自动部署到测试环境
- `release`：生产分支，只接受来自 `main` 的 PR

发布流程：在 `main` 上开发并验证 → 开 PR（`main` → `release`）→ 合并，生产环境自动部署。

PR 地址：https://github.com/PiGodzyh/Essay-Judge/compare/release...main

## 后端开发

- 函数放在 `supabase/functions/<name>/index.ts`，并在 `supabase/config.jsonc` 配置 `verify_jwt`
- 数据库变更放在 `supabase/migrations/YYYYMMDDHHMMSS_描述.sql`
- 新表建好后要显式授权，例如 `grant select, insert on public.<表> to service_role;`
- push 后由 Supabase 云端自动执行，不需要数据库密码，也不需要本地跑 Supabase
- 已经合并过的迁移不要修改，新增迁移来修正

## 数据库交互示例

以 `notes` 表为例（迁移见 `supabase/migrations/20261217153000_create_notes.sql`）：

- `GET /functions/v1/notes`：返回最近 20 条
- `POST /functions/v1/notes`：body `{"content":"..."}`，插入一条
- 页面底部「数据库示例」可以直接输入和保存

函数里用 Supabase 自动注入的 `SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY` 访问 PostgREST。service key 只存在于函数运行环境，前端不会接触。

## 安全

- 不要提交 `service_role` key、数据库密码、模型 API key
- `anon` key 可以出现在前端，通过 `.env.local` 管理
- 新表必须开启 RLS

## 常见问题

- 页面改了没生效：等 1–2 分钟，或加 `?v=数字` 打开
- 生产接口 404：确认已合并到 `release`，且生产项目的集成分支设为 `release`
- 部署结果：看 commit 旁的检查状态，或 Supabase Dashboard 的 Edge Functions / Logs

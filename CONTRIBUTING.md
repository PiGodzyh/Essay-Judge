# 协作规范

## 环境准备

- Node 18.18+（建议 20/22）
- Git
- 改后端时需要 Supabase CLI：`npm i -g supabase`
- Windows PowerShell 如果禁止运行 `.ps1`，把 `npm` / `supabase` 换成 `npm.cmd` / `supabase.cmd`

## 克隆与运行

```bash
git clone git@github.com:PiGodzyh/Essay-Judge.git
cd Essay-Judge
npm install
npm run dev
```

打开 http://localhost:3000 。线上测试页是 `docs/index.html`，纯静态，改完直接提交即可。

需要环境变量时，复制 `.env.example` 为 `.env.local` 并填写（`.env.local` 已在 `.gitignore` 中）。

## 分支约定

- `main`：开发分支。日常提交推到这里，自动部署到测试环境。
- `release`：生产分支。只接受来自 `main` 的 PR，合并后自动部署到生产环境。
- 较大的改动建议先开 feature 分支，合并回 `main` 后再发布。

不要直接往 `release` 提交或强推，该分支已开启保护规则。

## 提交流程

1. 提交并 push 到 `main`
2. 打开测试页验证：`https://pigodzyh.github.io/Essay-Judge/?env=dev`
3. 确认无误后开 PR：https://github.com/PiGodzyh/Essay-Judge/compare/release...main
4. 合并 PR，等待生产环境自动部署（约 1–2 分钟）
5. 验证生产接口和页面

## 后端开发

### Edge Functions

- 新函数放在 `supabase/functions/<name>/index.ts`
- 在 `supabase/config.jsonc` 的 `functions` 下添加 `verify_jwt` 配置
- 需要浏览器直接调用的接口，关闭 JWT 校验并返回 CORS 头
- 部署后实际调用一次，确认返回符合预期

### 数据库迁移

- 文件放在 `supabase/migrations/`，命名 `YYYYMMDDHHMMSS_描述.sql`
- 一次迁移只做一件事
- 已经合并过的迁移不要修改，新增迁移来修正
- 不需要数据库密码：push 到对应分支后由 Supabase 云端执行
- 有数据风险的迁移（删列、改类型、批量更新）先备份，并在测试环境完整跑一遍

### 本地连数据库（可选）

一般不需要。确实需要时可安装 Supabase CLI 后执行：

```bash
supabase login
supabase link --project-ref pzzpkbqrpnbzgmikwkhe
```

`link` 提示输入数据库密码时可以直接回车跳过，部署函数不受影响。

## 密钥与安全

- 禁止提交：`service_role` key、数据库密码、模型 API key、个人 access token
- 可以公开：`anon` / publishable key（设计上给前端使用），但仍通过环境变量管理
- 模型密钥用 `supabase secrets set` 或 Dashboard 配置，测试和生产分开
- 新表必须开启 RLS

## 代码约定

- 前端和函数返回的中文内容统一使用 UTF-8，不要用系统默认编码生成文件
- 函数返回 JSON 时带上 `content-type: application/json; charset=utf-8`
- 不要为了通过检查而绕过部署流程

## 常见问题

**Q：`supabase link` 要求输入数据库密码？**
直接回车跳过。只有本地 `db push` / `db pull` 需要密码，函数部署和云端自动部署都不需要。

**Q：本地没有 Docker，能开发吗？**
能。本地不需要跑 Supabase 栈，后端改动 push 后在测试环境验证即可。

**Q：改了页面但没生效？**
GitHub Pages 有缓存，等 1–2 分钟或用 `?v=任意数字` 打开。

**Q：生产接口 404？**
检查两件事：代码是否已合并到 `release`；生产项目的 GitHub 集成 production branch 是否配置为 `release`。

**Q：部署去哪里看结果？**
GitHub commit 旁边的检查状态，或 Supabase Dashboard 的 Edge Functions / Logs。

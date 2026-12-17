# Essay-Judge

作文评测项目：前端静态页 + Supabase 后端（Postgres / Auth / Storage / Edge Functions）。

## 当前状态

- 已有：网络连通性测试页、`ping` 健康检查接口
- 待开发：作文评分业务（数据表、评分函数、正式前端页面）

## 目录结构

```
app/                     Next.js 页面（本机开发用，线上暂未使用）
docs/index.html          线上测试页，GitHub Pages 直接发布，无需构建
supabase/
  config.jsonc           本地/部署配置，函数 verify_jwt 等
  functions/ping/        健康检查接口，返回 JSON
  functions/web/         早期尝试（返回纯文本），可忽略
  migrations/            数据库迁移，push 后自动执行
```

## 快速开始

需要 Node 18.18+（建议 20/22），Windows 上用 `npm.cmd` 可以绕过 PowerShell 执行策略限制。

```bash
git clone git@github.com:PiGodzyh/Essay-Judge.git
cd Essay-Judge
npm install
npm run dev
```

打开 http://localhost:3000 。

如果只改线上测试页，直接编辑 `docs/index.html` 即可，不需要构建。

## 环境

| 环境 | Supabase 项目 | 分支 | 页面 |
|---|---|---|---|
| 测试 | `pzzpkbqrpnbzgmikwkhe` | `main` | https://pigodzyh.github.io/Essay-Judge/?env=dev |
| 生产 | `ioyjacdqsrzflcmhxvhu` | `release` | https://pigodzyh.github.io/Essay-Judge/ |

页面默认连接生产环境，加 `?env=dev` 切换到测试环境。

## 发布流程

1. 开发提交到 `main`，测试环境自动部署
2. 在测试环境验证
3. 开 PR：`main` → `release`
4. 合并后生产环境自动部署

详细说明见 [DEPLOYMENT.md](./DEPLOYMENT.md)，开发规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

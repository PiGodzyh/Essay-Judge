# 部署与环境

## 环境对照

| 环境 | Supabase 项目 | 分支 |
|---|---|---|
| 测试 | `pzzpkbqrpnbzgmikwkhe` | `main` |
| 生产 | `ioyjacdqsrzflcmhxvhu` | `release` |

## 分支模型

| 分支 | 用途 | 对应 Supabase 项目 |
|---|---|---|
| `main` | 日常开发、测试 | 测试环境 |
| `release` | 生产发布 | 生产环境 |

流程：

1. 开发和提交在 `main` 上进行，push 后测试环境自动部署
2. 在测试环境验证功能
3. 开 PR：`main` → `release`，review 后合并
4. 合并后生产环境自动部署

`release` 只接受来自 `main` 的合并，不要直接往 `release` 提交代码。

## Supabase GitHub 集成

每个 Supabase 项目都要单独绑定同一个仓库：

1. Dashboard → Project Settings → Integrations → GitHub
2. 选择仓库 `PiGodzyh/Essay-Judge`
3. Working directory 填 `supabase`
4. Production branch：
   - 测试项目：`main`
   - 生产项目：`release`

push 到对应分支后，集成会自动执行：

- `supabase/migrations/*.sql` 的数据库迁移
- `supabase/functions/*/` 的 Edge Functions 部署

## 前端接口地址

`docs/index.html` 的接口地址按 `?env` 参数选择：

- 不带参数：生产项目
- `?env=dev`：测试项目

部署测试页时用 `?env=dev`，生产页默认走生产项目。

## 数据库迁移规范

- 文件名格式：`YYYYMMDDHHMMSS_描述.sql`
- 一次迁移只做一件事，方便定位和回滚
- 已经合并到 `release` 的迁移不要修改，新增迁移来修正
- 涉及删列、改类型、批量更新数据的迁移，必须先在测试环境完整跑一遍
- 免费计划没有自动备份，执行有数据风险的迁移前先用 `pg_dump` 备份

## 回滚

- Edge Functions：Dashboard → Edge Functions → 选择历史版本回滚
- 数据库：写一个反向迁移，走 `main` → `release` 流程发布
- 前端：`git revert` 后重新合并，GitHub Pages 会自动更新

## 环境变量与密钥

- 每个 Supabase 项目的 Secrets 独立配置，测试和生产的模型 API key 分开
- 不要在任何分支提交 `service_role` key、数据库密码、模型 key
- 前端只能使用 `anon` / publishable key

## 分支保护

`release` 分支已开启以下规则：

- Require a pull request before merging：禁止直接 push
- Block force pushes：禁止强推
- Restrict deletions：禁止删除分支
- Required approvals：0（可自行合并自己的 PR，需要时改为 1）

注意：不要勾选 **Restrict updates**，否则连 PR 合并都会被拦；Bypass list 保持为空，规则才对所有人生效。

开启保护后，`git push origin main:release` 会被拒绝，必须走 PR。

## 合并与发布

网页操作：

1. 打开 https://github.com/PiGodzyh/Essay-Judge/compare/release...main
2. 确认 base 是 `release`、compare 是 `main`
3. Create pull request → Merge pull request

命令行（仅在未开启保护时可用）：

```bash
git push origin main:release
```

合并后 Supabase 自动部署，通常 1–2 分钟完成。

## 部署验证

接口：

```
测试：https://pzzpkbqrpnbzgmikwkhe.supabase.co/functions/v1/ping
生产：https://ioyjacdqsrzflcmhxvhu.supabase.co/functions/v1/ping
```

页面：

```
测试：https://pigodzyh.github.io/Essay-Judge/?env=dev
生产：https://pigodzyh.github.io/Essay-Judge/
```

部署失败时查看：GitHub commit 旁的检查状态、Supabase Dashboard → Edge Functions / Logs。

## 数据库密码

- 协作开发不需要数据库密码，迁移由 GitHub 集成在云端执行
- `supabase link` 提示密码时可以直接回车跳过
- 确实需要直连时，创建独立数据库角色并单独发密码，不要共享项目根密码
- 密码只放在密码管理器中，不要写入仓库、文档或聊天记录

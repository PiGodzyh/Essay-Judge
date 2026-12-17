# 部署

## 环境

| 环境 | Supabase 项目 | 分支 |
|---|---|---|
| 测试 | `pzzpkbqrpnbzgmikwkhe` | `main` |
| 生产 | `ioyjacdqsrzflcmhxvhu` | `release` |

## 流程

1. 开发提交到 `main`，测试环境自动部署
2. 验证通过后开 PR：`main` → `release`
3. 合并后生产环境自动部署，约 1–2 分钟

PR 地址：https://github.com/PiGodzyh/Essay-Judge/compare/release...main

## 分支保护

`release` 已开启：必须 PR 合并、禁止强推、禁止删除。

不要勾选 Restrict updates，Bypass list 保持为空。

## 验证

```
测试接口：https://pzzpkbqrpnbzgmikwkhe.supabase.co/functions/v1/ping
生产接口：https://ioyjacdqsrzflcmhxvhu.supabase.co/functions/v1/ping
测试页面：https://pigodzyh.github.io/Essay-Judge/?env=dev
生产页面：https://pigodzyh.github.io/Essay-Judge/
```

## 密钥

- 测试和生产项目的 Secrets 分开配置
- 不要提交 `service_role` key、数据库密码、模型 key

## 回滚

- 函数：Dashboard → Edge Functions 选择历史版本
- 数据库：写反向迁移，走 `main` → `release` 发布
- 前端：`git revert` 后重新合并

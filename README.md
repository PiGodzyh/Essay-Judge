# Essay-Judge

作文评测项目。当前只包含一个网络连通性测试页，用于确认国内网络能否访问 Supabase。

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:3000 ，页面会自动探测百度、GitHub、Supabase 域名。

想直接测试自己的 Supabase 项目，在 `.env.local` 中设置：

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
```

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

## 公网访问

`docs/index.html` 是同一页面的纯静态版本，用于 GitHub Pages：

1. 仓库 Settings → Pages
2. Source 选 **Deploy from a branch**
3. Branch 选 `main`，目录选 `/docs`，保存

地址为 `https://<你的GitHub用户名>.github.io/Essay-Judge/`。

## 部署流程

开发在 `main`，验证通过后合并到 `release`，详细说明见 [DEPLOYMENT.md](./DEPLOYMENT.md)。

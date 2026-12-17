import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Essay-Judge 网络连通性测试',
  description: '检测当前网络能否访问 Supabase 及相关服务',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

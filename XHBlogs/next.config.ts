import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 🚨 核心修改 1：关掉纯静态导出，让 Vercel 帮你把 API 跑起来！
  // output: 'export',

  // 🚨 核心修改 2：Vercel 不需要强制加斜杠，关掉它能避免很多 API 路径匹配错误
  // trailingSlash: true,

  // 下面这些可以保留
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true, // 忽略 TS 错误，方便快速部署
  },
  // 🚨 修复：上层目录（YouandMe）有 .git，Turbopack 会误判工作区根目录，
  // 导致 tailwindcss 等依赖解析失败。这里强制指定项目根为当前目录。
  turbopack: {
    root: __dirname,
  },
  outputFileTracingRoot: __dirname,
  // 2026-11-30 关掉开发期左下角浮标：它会压住底部液态 Tab 的第一个按钮（仅 dev 生效，不影响构建产物）
  devIndicators: false,
  // 2026-11-30 局域网手机访问：放行本机局域网 IP 的开发资源（HMR/静态资源），
  // 否则 Next.js dev 会拦截非 localhost 来源的请求导致手机白屏
  allowedDevOrigins: ["10.25.62.198"],
};

export default nextConfig;
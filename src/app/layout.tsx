import type { Metadata, Viewport } from "next";
import "./globals.css";

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";
const basePath =
  rawBasePath && rawBasePath !== "/"
    ? `/${rawBasePath.replace(/^\/+|\/+$/g, "")}`
    : "";

export const metadata: Metadata = {
  title: "发不发 · BeforePost — 给拧巴人的发前冷静室",
  description:
    "在发朋友圈、小红书、Instagram 或 X 之前，先放这里晾一下。帮你判断值不值得发、怎么挑图、写几版不像 AI 的活人话，仅存在你的本机浏览器。",
  manifest: `${basePath}/manifest.json`,
  icons: {
    icon: `${basePath}/icon.svg`,
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F5F7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#0071E3]/15 selection:text-[#1D1D1F]">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: { default: 'ArchMap · 架构师选型导航', template: '%s · ArchMap' },
  description: '不是链接墙，是架构师的选型决策工具。12 个技术域、带反向约束的工具卡片、场景选择器、A vs B 对比、学习路径与参考架构。',
  keywords: ['架构师', '技术选型', '数据库选型', '开源工具', '分布式系统', '云原生', '学习路径'],
  openGraph: {
    title: 'ArchMap · 架构师选型导航',
    description: '给场景，给结论，也给反向约束。',
    type: 'website',
    locale: 'zh_CN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        {/* Google Tag Manager — GTM-MCQS5FKN */}
        <script dangerouslySetInnerHTML={{ __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MCQS5FKN';
          document.head.appendChild(s);
        ` }} />
      </head>
      <body className="min-h-screen">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MCQS5FKN"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}

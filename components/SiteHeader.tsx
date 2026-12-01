'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { SearchPalette } from './SearchPalette';

const nav = [
  { href: '/daily', label: '每日信号' },
  { href: '/domains', label: '技术域' },
  { href: '/scenarios', label: '场景选型' },
  { href: '/compare', label: '对比' },
  { href: '/learn', label: '学习路径' },
  { href: '/architectures', label: '架构模板' },
  { href: '/adr', label: 'ADR' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/90 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center gap-4">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="ArchMap 首页">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition-transform group-hover:rotate-3">
              <Icon name="Waypoints" className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-ink-900">
              Arch<span className="text-brand-600">Map</span>
            </span>
            <span className="hidden rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-semibold text-ink-500 sm:inline">选型导航</span>
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link key={item.href} href={item.href}
                  className={`rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${active ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-2 rounded-lg border border-ink-200 bg-white px-2.5 text-[13px] text-ink-500 transition-colors hover:border-ink-300 hover:text-ink-800 sm:w-56">
              <Icon name="Search" className="h-4 w-4" />
              <span className="hidden sm:inline">搜索工具、对比、指南…</span>
              <kbd className="ml-auto hidden items-center gap-0.5 rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-400 sm:flex">⌘K</kbd>
            </button>
            <a href="https://github.com/ohalo/ArchMap" target="_blank" rel="noreferrer"
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-50 hover:text-ink-900 sm:flex"
              aria-label="GitHub 仓库">
              <Icon name="Github" className="h-[18px] w-[18px]" />
            </a>
            <button onClick={() => setMenuOpen(v => !v)} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-600 hover:bg-ink-50 lg:hidden" aria-label="打开菜单">
              <Icon name={menuOpen ? 'X' : 'Menu'} className="h-5 w-5" />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-ink-100 bg-white px-5 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {nav.map(item => (
                <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">{item.label}</Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

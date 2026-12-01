'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

export function MermaidChart({ chart, title }: { chart: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function render() {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'loose',
          themeVariables: {
            primaryColor: '#eef4ff',
            primaryBorderColor: '#3563f5',
            primaryTextColor: '#222531',
            lineColor: '#8793ad',
            secondaryColor: '#f6f8fb',
            tertiaryColor: '#ffffff',
            fontSize: '13px',
            fontFamily: 'ui-sans-serif, -apple-system, "PingFang SC", sans-serif',
          },
        });
        if (cancelled || !ref.current) return;
        const { svg } = await mermaid.render(`merm-${title}-${Date.now()}`, chart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
          setLoaded(true);
        }
      } catch (e) {
        console.error('Mermaid render failed', e);
        setError(true);
      }
    }
    render();
    return () => { cancelled = true; };
  }, [chart, title]);

  return (
    <div className="mermaid-wrap overflow-x-auto rounded-xl border border-ink-200 bg-ink-50/50 p-5">
      {!loaded && !error && (
        <div className="flex h-40 items-center justify-center gap-2 text-sm text-ink-400">
          <Icon name="Sparkles" className="h-4 w-4 animate-pulse" />正在渲染架构图…
        </div>
      )}
      {error && (
        <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-ink-600">{chart}</pre>
      )}
      <div ref={ref} className={loaded ? 'block' : 'hidden'} />
    </div>
  );
}

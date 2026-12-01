'use client';

import { useState } from 'react';
import { Icon } from './Icon';

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {
        setCopied(false);
      }
    }} className="btn border border-ink-200 bg-white text-ink-600 hover:border-brand-300 hover:text-brand-700">
      <Icon name={copied ? 'Check' : 'FileText'} className="h-3.5 w-3.5" />
      {copied ? '已复制' : '复制模板'}
    </button>
  );
}

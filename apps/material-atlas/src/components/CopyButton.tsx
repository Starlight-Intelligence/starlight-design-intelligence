'use client';

import * as React from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { Button } from '@starlight/materials/primitives';

export function CopyButton({
  value,
  label = 'Copy',
  material = 'ink',
  className,
}: {
  value: string;
  label?: string;
  material?: 'glass' | 'paper' | 'ink';
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      material={material}
      size="sm"
      onClick={handleCopy}
      className={className}
      aria-live="polite"
    >
      {copied ? <Check className="size-3.5 text-signal" /> : <Copy className="size-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function DownloadTextButton({
  filename,
  content,
  mimeType = 'text/plain;charset=utf-8',
  label = 'Download',
  material = 'ink',
}: {
  filename: string;
  content: string;
  mimeType?: string;
  label?: string;
  material?: 'glass' | 'paper' | 'ink';
}) {
  function handleDownload() {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" material={material} size="sm" onClick={handleDownload}>
      <Download className="size-3.5" />
      <span>{label}</span>
    </Button>
  );
}

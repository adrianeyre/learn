import { useEffect, useRef, useState } from 'react';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without the async clipboard API.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok: boolean;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

/** Copies a code block's exact text, announcing the result. */
export default function CopyButton({ code, caption }: { code: string; caption: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    setStatus((await copyText(code)) ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), 2500);
  };

  return (
    <>
      <button type="button" className="copy-button" onClick={onClick} aria-label={`Copy code: ${caption}`}>
        <span aria-hidden="true">{status === 'copied' ? '✓ Copied' : '⧉ Copy'}</span>
      </button>
      <span className="visually-hidden" role="status">
        {status === 'copied' ? 'Code copied' : status === 'failed' ? 'Copy failed; select the code and copy it' : ''}
      </span>
    </>
  );
}

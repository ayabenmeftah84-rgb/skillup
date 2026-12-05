import { useState } from 'react';
import Icon from './Icon';

// Mini rendu Markdown (sans dépendance, sans dangerouslySetInnerHTML)
function inline(text) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((p, i) => {
    if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return p;
  });
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  };
  return (
    <div className="codeblock">
      <div className="codeblock-bar">
        <span>{lang || 'code'}</span>
        <button type="button" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copié' : 'Copier'}
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}

const UL = /^\s*[-*]\s+/;
const OL = /^\s*\d+[.)]\s+/;

export default function Markdown({ text }) {
  const lines = text.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      out.push(<CodeBlock key={out.length} lang={lang} code={code.join('\n')} />);
    } else if (UL.test(line)) {
      const items = [];
      while (i < lines.length && UL.test(lines[i])) items.push(lines[i++].replace(UL, ''));
      out.push(<ul key={out.length}>{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ul>);
    } else if (OL.test(line)) {
      const items = [];
      while (i < lines.length && OL.test(lines[i])) items.push(lines[i++].replace(OL, ''));
      out.push(<ol key={out.length}>{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ol>);
    } else if (/^#{1,4}\s/.test(line)) {
      out.push(<h4 key={out.length}>{inline(line.replace(/^#{1,4}\s+/, ''))}</h4>);
      i++;
    } else if (!line.trim()) {
      i++;
    } else {
      const para = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s)/.test(lines[i].trim()) && !UL.test(lines[i]) && !OL.test(lines[i])) {
        para.push(lines[i++]);
      }
      out.push(<p key={out.length}>{inline(para.join(' '))}</p>);
    }
  }
  return <div className="md">{out}</div>;
}
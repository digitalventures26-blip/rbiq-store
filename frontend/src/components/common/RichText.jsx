import { Link } from 'react-router-dom';

// Safe text renderer for pages and blog posts. It supports:
//   # Heading   ## Subheading   ### Small heading     - bullet     1. numbered     **bold**     [label](https://link)
// Raw HTML is NEVER run: everything is turned into plain React elements, and unsafe links are shown as plain text.
const SAFE_URL = /^(https:\/\/|mailto:|tel:|\/(?!\/))/i;

function linkFor(label, url, key) {
  if (!SAFE_URL.test(url)) return label; // e.g. javascript: links are blocked
  if (url.startsWith('/')) return <Link key={key} to={url} className="font-semibold text-brand-blue hover:underline">{label}</Link>;
  return <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue hover:underline">{label}</a>;
}

function inline(text, base) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let i = 0;
  let m = re.exec(text);
  while (m) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const token = m[0];
    if (token.startsWith('**')) {
      out.push(<strong key={`${base}-${i}`} className="font-bold text-brand-navy">{token.slice(2, -2)}</strong>);
    } else {
      const parts = /\[([^\]]+)\]\(([^)\s]+)\)/.exec(token);
      out.push(linkFor(parts[1], parts[2], `${base}-${i}`));
    }
    last = m.index + token.length;
    i += 1;
    m = re.exec(text);
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const HEADINGS = {
  1: ['h2', 'mt-2 text-2xl font-extrabold'],
  2: ['h3', 'mt-2 text-xl font-bold'],
  3: ['h4', 'mt-2 text-lg font-bold'],
};

function renderBlock(block, key) {
  const lines = block.split('\n').filter((l) => l.trim() !== '');
  if (!lines.length) return null;

  const h = /^(#{1,3})\s+(.*)$/.exec(lines[0]);
  if (h) {
    const [Tag, cls] = HEADINGS[h[1].length];
    const rest = lines.slice(1).join('\n');
    return (
      <div key={key} className="space-y-3">
        <Tag className={cls}>{inline(h[2], `${key}h`)}</Tag>
        {rest && renderBlock(rest, `${key}r`)}
      </div>
    );
  }
  if (lines.every((l) => /^[-*]\s+/.test(l))) {
    return <ul key={key} className="list-disc space-y-1 pl-6">{lines.map((l, i) => <li key={i}>{inline(l.replace(/^[-*]\s+/, ''), `${key}-${i}`)}</li>)}</ul>;
  }
  if (lines.every((l) => /^\d+\.\s+/.test(l))) {
    return <ol key={key} className="list-decimal space-y-1 pl-6">{lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+\.\s+/, ''), `${key}-${i}`)}</li>)}</ol>;
  }
  return (
    <p key={key} className="leading-relaxed">
      {lines.map((l, i) => (
        <span key={i}>{i > 0 && <br />}{inline(l, `${key}-${i}`)}</span>
      ))}
    </p>
  );
}

export default function RichText({ text = '', className = '' }) {
  const blocks = String(text).replace(/\r\n/g, '\n').split(/\n{2,}/);
  return <div className={`space-y-4 text-slate-700 ${className}`}>{blocks.map((b, i) => renderBlock(b, `b${i}`))}</div>;
}
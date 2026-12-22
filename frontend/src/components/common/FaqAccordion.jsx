import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import RichText from './RichText';

// Splits page text at every "## Question" line. Anything before the first question is shown as an introduction.
export function parseFaq(text) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const intro = [];
  const items = [];
  lines.forEach((line) => {
    const q = /^##\s+(.*)$/.exec(line);
    if (q) items.push({ q: q[1].trim(), a: [] });
    else if (items.length) items[items.length - 1].a.push(line);
    else intro.push(line);
  });
  return { intro: intro.join('\n').trim(), items: items.map((i) => ({ q: i.q, a: i.a.join('\n').trim() })) };
}

export default function FaqAccordion({ text }) {
  const { intro, items } = parseFaq(text);
  const [open, setOpen] = useState(0);

  if (!items.length) return <RichText text={text} />;
  return (
    <div className="space-y-4">
      {intro && <RichText text={intro} />}
      <div className="space-y-3">
        {items.map((it, i) => (
          <div key={it.q} className="card overflow-hidden">
            <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-brand-navy" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              {it.q}
              <ChevronDown className={`h-5 w-5 shrink-0 text-brand-blue transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <div className="px-5 pb-5"><RichText text={it.a} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
}
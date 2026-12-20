import type { Block, Span } from "@/lib/types";
import { RecallCards } from "./recall-cards";
import { Diagram } from "./diagram";
import { CodeBlock } from "./code-block";
import { CodeOsBlock } from "./code-os-block";
import {
  AlertTriangle, Code2, Hand, HelpCircle, Info, Laptop, Lightbulb, Pin, Shuffle, Sparkles, Terminal, Users,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";

export function Spans({ spans }: { spans: Span[] }) {
  return (
    <>
      {spans.map((s, i) => {
        let node: ReactNode = s.t;
        if (s.c) node = <code className="inline-code">{node}</code>;
        if (s.i) node = <em>{node}</em>;
        if (s.b) node = <strong>{node}</strong>;
        // A site-relative link ("/envoy-gateway/day08-…/") points into another book on the shelf:
        // it opens in the same tab, like any other page of the site.
        if (s.h)
          node = s.h.startsWith("/") ? (
            <a href={s.h} className="book-link">
              {node}
            </a>
          ) : (
            <a href={s.h} target="_blank" rel="noreferrer" className="book-link">
              {node}
            </a>
          );
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

type CalloutStyle = { icon: ComponentType<{ className?: string }>; tone: string };

const CALLOUTS: Record<string, CalloutStyle> = {
  "Big idea": { icon: Sparkles, tone: "callout-accent" },
  Remember: { icon: Pin, tone: "callout-yellow" },
  Analogy: { icon: Shuffle, tone: "callout-teal" },
  "Pause and predict": { icon: HelpCircle, tone: "callout-dashed" },
  "Common mistake": { icon: AlertTriangle, tone: "callout-red" },
  "Try it": { icon: Hand, tone: "callout-green" },
  "AI prompt": { icon: Terminal, tone: "callout-slate" },
  Note: { icon: Info, tone: "callout-neutral" },
  Tip: { icon: Lightbulb, tone: "callout-green" },
  Warning: { icon: AlertTriangle, tone: "callout-red" },
  "In the code": { icon: Code2, tone: "callout-slate" },
  "Contributor lens": { icon: Users, tone: "callout-teal" },
  // Shown only to readers on that system (data-os-variant); the PDF prints all three.
  "On macOS": { icon: Laptop, tone: "callout-slate" },
  "On Linux": { icon: Laptop, tone: "callout-slate" },
  "On Windows": { icon: Laptop, tone: "callout-slate" },
};

export function Quote({ block }: { block: Extract<Block, { k: "quote" }> }) {
  return (
    <figure id={block.id} data-anchor className="pull-quote">
      <blockquote>
        <Spans spans={block.s} />
      </blockquote>
      {block.cite.length > 0 && (
        <figcaption>
          — <Spans spans={block.cite} />
        </figcaption>
      )}
    </figure>
  );
}

function Callout({ block }: { block: Extract<Block, { k: "callout" }> }) {
  const style = CALLOUTS[block.kind] ?? { icon: Info, tone: "callout-neutral" };
  const Icon = style.icon;
  return (
    <aside id={block.id} data-anchor data-os-variant={block.os} className={`callout ${style.tone}`}>
      <div className="callout-label">
        <span className="callout-icon" aria-hidden>
          <Icon className="size-4" />
        </span>
        <span className="eyebrow inline-block first-letter:uppercase">{block.kind}</span>
      </div>
      <div className="callout-body">
        <Blocks blocks={block.children} />
      </div>
    </aside>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.k) {
    case "h": {
      const Tag = b.l === 2 ? "h2" : "h3";
      return (
        <Tag id={b.id} data-anchor data-section={b.l === 2 ? "" : undefined}>
          <a href={`#${b.id}`} className="heading-link">
            <Spans spans={b.s} />
          </a>
        </Tag>
      );
    }
    case "p":
      return (
        <p id={b.id} data-anchor>
          <Spans spans={b.s} />
        </p>
      );
    case "list": {
      const Tag = b.o ? "ol" : "ul";
      return (
        <Tag>
          {b.items.map((item, i) => (
            <li key={i}>
              <Blocks blocks={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "code":
      return <CodeBlock code={b.text} lang={b.lang} />;
    case "code-os":
      return <CodeOsBlock variants={b.variants} />;
    case "table":
      return (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {b.rows[0]?.map((c, i) => (
                  <th key={i}>
                    <Spans spans={c} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.slice(1).map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <Spans spans={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return <Quote block={b} />;
    case "callout":
      return <Callout block={b} />;
    case "diagram":
      return <Diagram src={b.src} caption={b.caption} w={b.w} h={b.h} />;
    case "cards":
      return <RecallCards cards={b.cards} />;
    case "hr":
      return <hr />;
    default:
      return null;
  }
}

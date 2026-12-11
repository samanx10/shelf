import { highlight } from "@/lib/highlight";
import type { Block } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { OsSwitch } from "./os-switch";

type Variant = Extract<Block, { k: "code-os" }>["variants"][number];

/**
 * One code slab with a version per operating system. Every version is in the static HTML; CSS shows the
 * one matching <html data-os>. Windows readers use WSL, so without a windows version they get the Linux
 * one, with a hint to run it there.
 */
export async function CodeOsBlock({ variants }: { variants: Variant[] }) {
  const hasWindows = variants.some((v) => v.os === "windows");
  const shows = (v: Variant) => (v.os === "linux" && !hasWindows ? "linux windows" : v.os);
  const html = await Promise.all(variants.map((v) => highlight(v.text, v.lang)));
  return (
    <div className="code-block code-os">
      <div className="code-bar">
        <span className="code-os-left">
          <OsSwitch />
          {!hasWindows && <span className="code-os-hint">in WSL</span>}
        </span>
        <span>
          {variants.map((v) => (
            <span key={v.os} data-os-variant={shows(v)}>
              <CopyButton text={v.text} />
            </span>
          ))}
        </span>
      </div>
      {variants.map((v, i) =>
        html[i] ? (
          <div key={v.os} data-os-variant={shows(v)} className="code-scroll" dangerouslySetInnerHTML={{ __html: html[i]! }} />
        ) : (
          <div key={v.os} data-os-variant={shows(v)} className="code-scroll">
            <pre>
              <code>{v.text}</code>
            </pre>
          </div>
        ),
      )}
    </div>
  );
}

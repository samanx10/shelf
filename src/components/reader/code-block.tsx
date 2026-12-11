import { highlight } from "@/lib/highlight";
import { CopyButton } from "./copy-button";

const LABEL: Record<string, string> = { bash: "Shell", go: "Go", json: "JSON", yaml: "YAML", python: "Python", ts: "TypeScript", powershell: "PowerShell" };

/** A code slab: highlighted at build time, with the language and a copy button in a header bar. */
export async function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const html = await highlight(code, lang);
  const label = lang && lang !== "text" ? (LABEL[lang] ?? lang) : "";
  return (
    <div className="code-block">
      <div className="code-bar">
        <span className="code-lang">{label}</span>
        <CopyButton text={code} />
      </div>
      {html ? (
        <div className="code-scroll" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="code-scroll">
          <pre>
            <code>{code}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

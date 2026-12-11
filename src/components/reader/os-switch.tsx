"use client";

import { useRef } from "react";
import { OS_LIST, OS_NAMES, setOs, useOs } from "@/lib/platform";

/**
 * macOS · Linux · Windows in a code bar. The selected look comes from <html data-os> in CSS, so the
 * static HTML is already right before hydration; aria-checked follows once React has the value.
 */
export function OsSwitch() {
  const os = useOs();
  const group = useRef<HTMLDivElement>(null);
  const active = os ?? "macos";
  return (
    <div ref={group} role="radiogroup" aria-label="Operating system" className="os-switch">
      {OS_LIST.map((o, i) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={os === o}
          tabIndex={o === active ? 0 : -1}
          data-os-opt={o}
          className="os-opt"
          onClick={() => setOs(o, group.current)}
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const j = (i + step + OS_LIST.length) % OS_LIST.length;
            setOs(OS_LIST[j], group.current);
            (group.current?.children[j] as HTMLElement | undefined)?.focus();
          }}
        >
          {OS_NAMES[o]}
        </button>
      ))}
    </div>
  );
}

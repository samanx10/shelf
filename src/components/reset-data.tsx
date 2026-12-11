"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { clearBookmark, resetSiteData } from "@/lib/progress";

export function ResetDataButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  const reset = async () => {
    if (!window.confirm("Reset all data for this site? This clears your progress, bookmark, and stored site data.")) return;
    await resetSiteData();
    window.location.reload();
  };

  const resetBookmark = () => {
    if (!window.confirm("Reset your bookmark? Your reading progress will stay saved.")) return;
    clearBookmark();
    setOpen(false);
  };

  if (compact) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          icon={<Trash2 />}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="text-sk-muted hover:text-sk-danger"
        >
          Reset
        </Button>
        {open && (
          <div role="menu" aria-label="Reset options" className="absolute right-0 bottom-full z-10 mb-2 min-w-44 rounded-[10px] border border-sk-border bg-sk-overlay p-1 shadow-sk-popover">
            <button type="button" role="menuitem" onClick={reset} className="block w-full rounded-[10px] px-3 py-2 text-left text-sm text-sk-ink hover:bg-sk-hover">
              Reset all data
            </button>
            <button type="button" role="menuitem" onClick={resetBookmark} className="block w-full rounded-[10px] px-3 py-2 text-left text-sm text-sk-ink hover:bg-sk-hover">
              Reset bookmark data
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <Button variant="ghost" size="sm" icon={<Trash2 />} onClick={reset} className="text-sk-muted hover:text-sk-danger">
      Reset all data
    </Button>
  );
}

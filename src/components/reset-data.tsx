"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { resetSiteData } from "@/lib/progress";

export function ResetDataButton() {
  const reset = async () => {
    if (!window.confirm("Reset all data for this site? This clears your progress, bookmark, and stored site data.")) return;
    await resetSiteData();
    window.location.reload();
  };

  return (
    <Button variant="ghost" size="sm" icon={<Trash2 />} onClick={reset} className="text-sk-muted hover:text-sk-danger">
      Reset all data
    </Button>
  );
}

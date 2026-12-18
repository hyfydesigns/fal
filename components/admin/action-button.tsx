"use client";

import { useTransition } from "react";
import type { Result } from "@/app/admin/actions";
import { useNotice } from "./notice";

type Props = { action: () => Promise<Result>; confirm?: string; primary?: boolean; children: React.ReactNode };

export function ActionButton({ action, confirm, primary, children }: Props) {
  const [pending, start] = useTransition();
  const notify = useNotice();
  return (
    <button
      type="button"
      disabled={pending}
      className={`btn min-h-11 px-4 py-1.5 ${primary ? "" : "btn-line"}`}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => notify(await action().catch((): Result => ({ error: "That didn't work. Check your connection and try again." }))));
      }}
    >
      {children}
    </button>
  );
}

"use client";

import { createContext, useContext, useState } from "react";
import type { Result } from "@/app/admin/actions";

const NoticeContext = createContext<(result: Result) => void>(() => {});
export const useNotice = () => useContext(NoticeContext);

/** Shows the outcome of an action at the bottom of the screen, even when the item it was about has moved away. */
export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState<Result>({});
  const text = result.error ?? result.ok;
  return (
    <NoticeContext value={setResult}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-4 z-20 flex justify-center">
        {text && (
          <div className={`flex max-w-xl items-center gap-5 border-[3px] border-ink p-4 font-bold ${result.error ? "bg-white text-[#b3121a]" : "bg-sun"}`}>
            <p>{text}</p>
            <button type="button" className="text-ink underline underline-offset-4" onClick={() => setResult({})}>Close</button>
          </div>
        )}
      </div>
    </NoticeContext>
  );
}

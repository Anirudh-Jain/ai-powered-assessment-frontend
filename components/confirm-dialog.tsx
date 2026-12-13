"use client";

import { useId, useRef, useState } from "react";
import { buttonClass } from "./ui";

export type Confirmation = {
  title: string;
  text?: string;
  confirmLabel: string;
  danger?: boolean;
};

/**
 * An in-app replacement for window.confirm. Render `dialog`, then await
 * `confirm(...)`, which is true only if the visitor agreed.
 */
export function useConfirm() {
  const ref = useRef<HTMLDialogElement>(null);
  const resolve = useRef<(agreed: boolean) => void>(undefined);
  const [content, setContent] = useState<Confirmation>();
  const id = useId();

  function confirm(confirmation: Confirmation) {
    setContent(confirmation);
    return new Promise<boolean>((done) => {
      resolve.current = done;
      if (!ref.current) return done(false);
      ref.current.returnValue = ""; // Escape keeps the previous value otherwise
      ref.current.showModal();
    });
  }

  const dialog = (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={content?.text ? `${id}-text` : undefined}
      onClose={(event) =>
        resolve.current?.(event.currentTarget.returnValue === "confirm")
      }
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-6 text-left text-ink shadow-xl backdrop:bg-black/50"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold">
        {content?.title}
      </h2>
      {content?.text && (
        <p id={`${id}-text`} className="mt-2 text-sm text-muted">
          {content.text}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          className={buttonClass("secondary")}
          onClick={() => ref.current?.close()}
        >
          Cancel
        </button>
        <button
          type="button"
          className={buttonClass(content?.danger ? "danger" : "primary")}
          onClick={() => ref.current?.close("confirm")}
        >
          {content?.confirmLabel}
        </button>
      </div>
    </dialog>
  );

  return { confirm, dialog };
}

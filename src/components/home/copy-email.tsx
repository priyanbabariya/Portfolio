"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");

  return (
    <button
      type="button"
      className="pill"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setLabel("Copied");
        } catch {
          setLabel("Couldn't copy");
        }
        setTimeout(() => setLabel("Copy email"), 1800);
      }}
    >
      {label}
    </button>
  );
}

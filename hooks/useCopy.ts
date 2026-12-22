"use client";

import { useState } from "react";

export function useCopy(timeout = 1500) {
  const [copied, setCopied] = useState<string | null>(null);
  async function copy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), timeout);
      return true;
    } catch {
      return false;
    }
  }
  return { copied, copy };
}

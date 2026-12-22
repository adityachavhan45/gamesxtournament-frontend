"use client";

import { useCallback, useState } from "react";
import { walletApi, type WalletState } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";

/**
 * Runs the Razorpay "Add money" flow with toasts. Close any open <dialog> BEFORE calling it:
 * a modal dialog sits in the browser's top layer and would cover Razorpay's checkout window.
 * Resolves with the new wallet state, or null if cancelled/failed.
 */
export function useAddMoney() {
  const toast = useToast();
  const [paying, setPaying] = useState(false);

  const addMoney = useCallback(
    async (amount: number): Promise<WalletState | null> => {
      setPaying(true);
      try {
        const state = await walletApi.addMoney(amount);
        toast.success("Money added", `${formatINR(amount)} added to your wallet.`);
        return state;
      } catch (e) {
        const { PaymentCancelledError } = await import("@/lib/razorpay");
        if (!(e instanceof PaymentCancelledError)) toast.error("Payment failed", e instanceof Error ? e.message : undefined);
        return null;
      } finally {
        setPaying(false);
      }
    },
    [toast],
  );

  return { addMoney, paying };
}

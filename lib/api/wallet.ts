import { api, seg } from "./http";
import type { WalletLimits, WalletSummary, WithdrawalInput } from "../types";

/** Player wallet on the backend. Amounts are whole rupees. */
export interface WalletState {
  wallet: WalletSummary;
  limits: WalletLimits;
}

export async function get(): Promise<WalletState> {
  return api<WalletState>("/wallet");
}

/**
 * Add money: creates a Razorpay order, opens Checkout, then lets the backend verify the signature
 * and credit the wallet. Throws PaymentCancelledError if the player closes the window.
 */
export async function addMoney(amount: number): Promise<WalletState> {
  const { order, keyId, prefill } = await api<{ order: { id: string; amount: number; currency: string }; keyId: string; prefill: { name: string; email: string; contact: string } }>(
    "/wallet/deposit/order",
    { method: "POST", json: { amount } },
  );
  const { openCheckout } = await import("../razorpay");
  const paid = await openCheckout({
    key: keyId,
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    name: "GamesX Tournaments",
    description: "Add money to wallet",
    prefill,
  });
  return api<WalletState>("/wallet/deposit/verify", { method: "POST", json: paid });
}

export async function requestWithdrawal(input: WithdrawalInput): Promise<WalletState> {
  return api<WalletState>("/wallet/withdrawals", { method: "POST", json: input });
}

export async function cancelWithdrawal(id: string): Promise<WalletState> {
  return api<WalletState>(`/wallet/withdrawals/${seg(id)}/cancel`, { method: "POST" });
}

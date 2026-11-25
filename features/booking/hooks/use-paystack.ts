"use client";

import { useCallback } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  paymentInitiated,
  paymentSucceeded,
  paymentFailed,
  paymentReset,
} from "@/store/slices/payment.slice";
import { useInitiatePaymentMutation } from "@/store/api/endpoints/payments.endpoints";

interface PaystackHandler {
  openIframe: () => void;
}

interface PaystackSetupConfig {
  key: string | undefined;
  email: string;
  amount: number;
  reference: string;
  currency: string;
  onSuccess: () => void;
  onCancel: () => void;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: PaystackSetupConfig) => PaystackHandler;
    };
  }
}

function extractErrorMessage(err: unknown): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: unknown }).data;
    if (typeof data === "object" && data !== null && "error" in data) {
      const message = (data as { error?: { message?: unknown } }).error
        ?.message;
      if (typeof message === "string") return message;
    }
  }
  return "Could not start payment";
}

export function usePaystack() {
  const dispatch = useAppDispatch();
  const [initiatePayment] = useInitiatePaymentMutation();

  const pay = useCallback(
    async (bookingId: string, onSuccess: () => void) => {
      dispatch(paymentReset());

      if (!window.PaystackPop) {
        dispatch(
          paymentFailed("Payment is still loading — please try again in a moment"),
        );
        return;
      }

      try {
        const result = await initiatePayment({ bookingId }).unwrap();
        dispatch(paymentInitiated(result.reference));

        const handler = window.PaystackPop.setup({
          key: process.env.NEXT_PUBLIC_PAYSTACK_KEY,
          email: result.clientEmail,
          amount: Number(result.amountKobo),
          reference: result.reference,
          currency: "NGN",
          onSuccess: () => {
            dispatch(paymentSucceeded());
            onSuccess();
          },
          onCancel: () => {
            dispatch(paymentReset());
          },
        });

        handler.openIframe();
      } catch (err) {
        dispatch(paymentFailed(extractErrorMessage(err)));
      }
    },
    [dispatch, initiatePayment],
  );

  return { pay };
}

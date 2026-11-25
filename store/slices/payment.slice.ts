import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type PaymentStatus = "idle" | "processing" | "success" | "failed";

interface PaymentState {
  status: PaymentStatus;
  gatewayRef: string | null;
  error: string | null;
}

const initialState: PaymentState = {
  status: "idle",
  gatewayRef: null,
  error: null,
};

const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    paymentInitiated: (state, action: PayloadAction<string>) => {
      state.status = "processing";
      state.gatewayRef = action.payload;
      state.error = null;
    },
    paymentSucceeded: (state) => {
      state.status = "success";
    },
    paymentFailed: (state, action: PayloadAction<string>) => {
      state.status = "failed";
      state.error = action.payload;
    },
    paymentReset: () => initialState,
  },
});

export const { paymentInitiated, paymentSucceeded, paymentFailed, paymentReset } =
  paymentSlice.actions;
export const paymentReducer = paymentSlice.reducer;

export const selectPaymentState = (state: { payment: PaymentState }) =>
  state.payment;

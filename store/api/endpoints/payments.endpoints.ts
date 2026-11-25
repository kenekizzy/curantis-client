import { caregiverngApi } from "../caregiverng.api";

interface InitiatePaymentResponse {
  authorizationUrl: string;
  reference: string;
  amountKobo: string;
  clientEmail: string;
}

export const paymentsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    initiatePayment: build.mutation<
      InitiatePaymentResponse,
      { bookingId: string }
    >({
      query: (body) => ({ url: "/payments/initiate", method: "POST", body }),
    }),
  }),
});

export const { useInitiatePaymentMutation } = paymentsEndpoints;

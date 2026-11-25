import { caregiverngApi } from "../caregiverng.api";

interface RegisterDto {
  email?: string;
  phone?: string;
  password: string;
  role: "CLIENT";
}

export const authEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation<{ userId: string }, RegisterDto>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
    }),
    verifyOtp: build.mutation<
      { verified: boolean },
      { identifier: string; code: string }
    >({
      query: (body) => ({ url: "/auth/otp/verify", method: "POST", body }),
    }),
    resendOtp: build.mutation<{ sent: boolean }, { identifier: string }>({
      query: (body) => ({ url: "/auth/otp/resend", method: "POST", body }),
    }),
    requestPasswordReset: build.mutation<{ sent: boolean }, { email: string }>({
      query: (body) => ({ url: "/auth/password/forgot", method: "POST", body }),
    }),
    resetPassword: build.mutation<
      { success: boolean },
      { identifier: string; code: string; newPassword: string }
    >({
      query: (body) => ({ url: "/auth/password/reset", method: "POST", body }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useRequestPasswordResetMutation,
  useResetPasswordMutation,
} = authEndpoints;

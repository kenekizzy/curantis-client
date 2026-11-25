import { caregiverngApi } from "../caregiverng.api";

export interface ClientProfile {
  fullName: string;
  avatarUrl: string | null;
  state: string;
  lga: string;
  careRecipientName: string | null;
  careRecipientAge: number | null;
  careRecipientRel: string | null;
  careNeedsSummary: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
}

export const profileEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyProfile: build.query<ClientProfile, void>({
      query: () => "/users/me/profile",
      providesTags: ["Profile"],
    }),
    updateMyProfile: build.mutation<ClientProfile, Partial<ClientProfile>>({
      query: (body) => ({ url: "/users/me/profile", method: "PUT", body }),
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const { useGetMyProfileQuery, useUpdateMyProfileMutation } =
  profileEndpoints;

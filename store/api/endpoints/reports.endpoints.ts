import { caregiverngApi } from "../caregiverng.api";

export type ReportStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "ESCALATED";

export interface Report {
  id: string;
  bookingId?: string;
  accusedId: string;
  category: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
}

interface CreateReportDto {
  bookingId?: string;
  accusedId: string;
  category: string;
  description: string;
  imageUrls?: string[];
}

export const reportsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    submitReport: build.mutation<{ referenceNumber: string }, CreateReportDto>({
      query: (body) => ({ url: "/reports", method: "POST", body }),
      invalidatesTags: ["Report"],
    }),
    getMyReports: build.query<Report[], void>({
      query: () => "/reports/me",
      providesTags: ["Report"],
    }),
  }),
});

export const { useSubmitReportMutation, useGetMyReportsQuery } =
  reportsEndpoints;

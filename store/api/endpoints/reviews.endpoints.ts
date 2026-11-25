import { caregiverngApi } from "../caregiverng.api";

export interface Review {
  id: string;
  bookingId: string;
  rating: number;
  body: string | null;
  createdAt: string;
}

interface CreateReviewDto {
  bookingId: string;
  rating: number;
  body?: string;
}

interface UpdateReviewDto {
  id: string;
  rating?: number;
  body?: string;
}

export const reviewsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    submitReview: build.mutation<
      { id: string; createdAt: string },
      CreateReviewDto
    >({
      query: (body) => ({ url: "/reviews", method: "POST", body }),
      invalidatesTags: (_result, _error, { bookingId }) => [
        "Review",
        { type: "Booking", id: bookingId },
        // refresh search results and profile pages showing this worker's rating
        "Caregiver",
      ],
    }),
    updateReview: build.mutation<void, UpdateReviewDto>({
      query: ({ id, ...body }) => ({
        url: `/reviews/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Review", "Caregiver"],
    }),
  }),
});

export const { useSubmitReviewMutation, useUpdateReviewMutation } =
  reviewsEndpoints;

import { caregiverngApi } from "../caregiverng.api";

export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";

export type RefundStatus = "PENDING" | "COMPLETED";

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  categoryName: string;
  status: BookingStatus;
  scheduledStart: string;
  durationHours: number;
  totalAmountKobo: string;
  careAddress: string;
  completedAt?: string;
  refundStatus?: RefundStatus;
  refundAmountKobo?: string;
}

interface CreateBookingDto {
  workerId: string;
  categoryId: string;
  scheduledStart: string;
  durationHours: number;
  careAddress: string;
  careRequirements?: string;
}

export const bookingsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyBookings: build.query<Booking[], { status?: string }>({
      query: (params) => ({ url: "/bookings", params }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Booking" as const, id })),
              "Booking",
            ]
          : ["Booking"],
    }),
    getBookingDetail: build.query<Booking, string>({
      query: (id) => `/bookings/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Booking", id }],
    }),
    createBooking: build.mutation<Booking, CreateBookingDto>({
      query: (body) => ({ url: "/bookings", method: "POST", body }),
      invalidatesTags: ["Booking"],
    }),
    cancelBooking: build.mutation<void, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/bookings/${id}/cancel`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Booking", id },
        "Booking",
      ],
    }),
  }),
});

export const {
  useGetMyBookingsQuery,
  useGetBookingDetailQuery,
  useCreateBookingMutation,
  useCancelBookingMutation,
} = bookingsEndpoints;

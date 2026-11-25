import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type BookingStep = "caregiver" | "form" | "estimate" | "payment" | "confirmed";

interface BookingFormData {
  workerId: string | null;
  categoryId: string;
  scheduledStart: string;
  durationHours: number;
  careAddress: string;
  careRequirements: string;
}

interface BookingFlowState {
  step: BookingStep;
  form: BookingFormData;
  estimate: { totalAmountKobo: string } | null;
  bookingId: string | null;
}

const initialForm: BookingFormData = {
  workerId: null,
  categoryId: "",
  scheduledStart: "",
  durationHours: 4,
  careAddress: "",
  careRequirements: "",
};

const initialState: BookingFlowState = {
  step: "caregiver",
  form: initialForm,
  estimate: null,
  bookingId: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    selectCaregiver: (state, action: PayloadAction<string>) => {
      state.form.workerId = action.payload;
      state.step = "form";
    },
    updateForm: (state, action: PayloadAction<Partial<BookingFormData>>) => {
      state.form = { ...state.form, ...action.payload };
    },
    setEstimate: (state, action: PayloadAction<{ totalAmountKobo: string }>) => {
      state.estimate = action.payload;
      state.step = "estimate";
    },
    bookingCreated: (state, action: PayloadAction<string>) => {
      state.bookingId = action.payload;
      state.step = "payment";
    },
    bookingConfirmed: (state) => {
      state.step = "confirmed";
    },
    resetBookingFlow: () => initialState,
  },
});

export const {
  selectCaregiver,
  updateForm,
  setEstimate,
  bookingCreated,
  bookingConfirmed,
  resetBookingFlow,
} = bookingSlice.actions;
export const bookingReducer = bookingSlice.reducer;

export const selectBookingFlow = (state: { booking: BookingFlowState }) =>
  state.booking;

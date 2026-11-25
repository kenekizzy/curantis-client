import { configureStore } from "@reduxjs/toolkit";
import { caregiverngApi } from "./api/caregiverng.api";
import { authReducer } from "./slices/auth.slice";
import { bookingReducer } from "./slices/booking.slice";
import { paymentReducer } from "./slices/payment.slice";
import { chatReducer } from "./slices/chat.slice";
import { uiReducer } from "./slices/ui.slice";
import { notificationReducer } from "./slices/notification.slice";

export const makeStore = () =>
  configureStore({
    reducer: {
      [caregiverngApi.reducerPath]: caregiverngApi.reducer,
      auth: authReducer,
      booking: bookingReducer,
      payment: paymentReducer,
      chat: chatReducer,
      ui: uiReducer,
      notifications: notificationReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(caregiverngApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

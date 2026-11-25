"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/store/hooks";
import { useGetNotificationsQuery } from "@/store/api/endpoints/notifications.endpoints";
import { setNotifications } from "@/store/slices/notification.slice";

export function useNotificationsSync() {
  const dispatch = useAppDispatch();
  const { data } = useGetNotificationsQuery();

  useEffect(() => {
    if (data) dispatch(setNotifications(data));
  }, [data, dispatch]);
}

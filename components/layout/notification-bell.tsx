"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  selectNotifications,
  selectUnreadCount,
  markAllRead,
} from "@/store/slices/notification.slice";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/store/api/endpoints/notifications.endpoints";
import { useNotificationsSync } from "@/features/notifications/hooks/use-notifications-sync";

export function NotificationBell() {
  useNotificationsSync();

  const [open, setOpen] = useState(false);
  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const dispatch = useAppDispatch();
  const [markAllReadApi] = useMarkAllNotificationsReadMutation();
  const [markNotificationReadApi] = useMarkNotificationReadMutation();

  const toggle = () => {
    setOpen((prev) => !prev);
    if (!open && unreadCount > 0) {
      dispatch(markAllRead());
      markAllReadApi().unwrap().catch(() => {});
    }
  };

  return (
    <div className="relative">
      <button type="button" onClick={toggle} className="relative" aria-label="Notifications">
        <Bell className="size-5" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 rounded-full bg-destructive px-1 text-[9px] text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-7 w-72 rounded-card border border-border bg-popover p-2 shadow-lg">
          {notifications.slice(0, 10).map((n) => (
            <div key={n.id} className="border-b border-border p-2 last:border-0">
              <p className="text-xs font-medium">{n.title}</p>
              <p className="text-[11px] text-muted-foreground">{n.body}</p>
            </div>
          ))}
          {!notifications.length ? (
            <p className="p-2 text-center text-xs text-muted-foreground">
              No notifications
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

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
} from "@/store/api/endpoints/notifications.endpoints";
import { useNotificationsSync } from "@/features/notifications/hooks/use-notifications-sync";

export function NotificationBell() {
  useNotificationsSync();

  const [open, setOpen] = useState(false);
  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const dispatch = useAppDispatch();
  const [markAllReadApi] = useMarkAllNotificationsReadMutation();

  const toggle = () => {
    setOpen((prev) => !prev);
    if (!open && unreadCount > 0) {
      dispatch(markAllRead());
      markAllReadApi().unwrap().catch(() => {});
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        className="relative flex size-9 items-center justify-center rounded-xl border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
        aria-label="Notifications"
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute top-11 right-0 z-50 w-80 overflow-hidden rounded-2xl border border-border bg-popover shadow-xl shadow-brand-900/10">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-xs font-semibold text-foreground">
              Notifications
            </p>
            <span className="text-[11px] text-muted-foreground">
              {notifications.length} total
            </span>
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {notifications.slice(0, 10).map((n) => (
              <div
                key={n.id}
                className="rounded-xl p-2.5 transition-colors hover:bg-muted/60"
              >
                <p className="text-xs font-medium text-foreground">{n.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                  {n.body}
                </p>
              </div>
            ))}
            {!notifications.length ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                You&apos;re all caught up.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

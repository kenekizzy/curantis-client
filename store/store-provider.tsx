"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";
import { setCredentials, type ClientUser } from "./slices/auth.slice";

export interface InitialAuthCredentials {
  user: ClientUser;
  accessToken: string;
}

export function StoreProvider({
  children,
  initialAuth,
}: {
  children: React.ReactNode;
  initialAuth?: InitialAuthCredentials | null;
}) {
  const [store] = useState(() => {
    const instance = makeStore();
    if (initialAuth?.accessToken && initialAuth.user?.id) {
      instance.dispatch(setCredentials(initialAuth));
    }
    return instance;
  });

  return <Provider store={store}>{children}</Provider>;
}

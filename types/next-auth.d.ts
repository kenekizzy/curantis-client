// The `export {}` makes this file a module rather than a global script —
// required for the `declare module` blocks below to *augment* next-auth's
// real types instead of replacing them outright.
export {};

declare module "next-auth" {
  interface User {
    accessToken: string;
    role: string;
  }

  interface Session {
    accessToken: string;
    error?: "RefreshAccessTokenError";
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    role?: string;
    error?: "RefreshAccessTokenError";
  }
}

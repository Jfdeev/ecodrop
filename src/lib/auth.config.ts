import type { NextAuthConfig } from "next-auth";

const AUTH_ROUTES = ["/login", "/register"];
const PROTECTED_ROUTES = [
  "/dashboard",
  "/scan",
  "/map",
  "/benefits",
  "/profile",
  "/onboarding",
];

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized: ({ auth, request: { nextUrl } }) => {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;
      const isProtected = PROTECTED_ROUTES.some((p) =>
        pathname.startsWith(p),
      );
      const isAuthRoute = AUTH_ROUTES.some((p) => pathname.startsWith(p));

      if (isProtected && !isLoggedIn) {
        const url = new URL("/login", nextUrl);
        url.searchParams.set("callbackUrl", pathname);
        return Response.redirect(url);
      }

      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
    jwt: async ({ token, user, trigger, session }) => {
      if (user) {
        token.id = (user as { id?: string }).id;
        token.onboardedAt =
          (user as { onboardedAt?: Date | null }).onboardedAt ?? null;
      }
      if (trigger === "update" && session?.onboardedAt !== undefined) {
        token.onboardedAt = session.onboardedAt;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (token.id) session.user.id = token.id as string;
      session.user.onboardedAt =
        (token.onboardedAt as Date | null | undefined) ?? null;
      return session;
    },
  },
};

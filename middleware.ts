import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    // Allow the request to proceed
    // AuthGuard component will handle role-based access control
    return null;
  },
  {
    callbacks: {
      authorized({ token }) {
        // Only require that token exists
        // AdminGuard component will handle ADMIN role check
        return !!token?.email;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};

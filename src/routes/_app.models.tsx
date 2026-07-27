import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/models")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/models") {
      throw redirect({ to: "/leaderboard" });
    }
  },
  component: () => <Outlet />,
});

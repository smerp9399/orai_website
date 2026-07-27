import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AuthUrlRecovery } from "@/components/auth-url-recovery";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const isDocs = useRouterState({
    select: (s) => s.location.pathname.startsWith("/docs"),
  });

  return (
    <div className="flex min-h-screen flex-col">
      <AuthUrlRecovery />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      {isDocs ? null : <SiteFooter />}
    </div>
  );
}

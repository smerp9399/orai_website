import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AuthUrlRecovery } from "@/components/auth-url-recovery";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <AuthUrlRecovery />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

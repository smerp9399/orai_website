import { createFileRoute } from "@tanstack/react-router";

import { signOut } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/_app/logout")({
  preload: false,
  loader: () => signOut(),
  component: LogoutPage,
});

function LogoutPage() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center px-6">
      <p className="text-sm text-muted-foreground">Signing out…</p>
    </div>
  );
}

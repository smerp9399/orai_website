import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { DocsSidebar } from "@/components/docs/docs-sidebar";

export const Route = createFileRoute("/_app/docs")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/docs" || location.pathname === "/docs/") {
      throw redirect({ to: "/docs/motivation" });
    }
  },
  component: DocsLayout,
});

function DocsLayout() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col md:flex-row">
      <DocsSidebar />
      <div className="min-w-0 flex-1 px-6 py-10 md:px-10 lg:px-12">
        <Outlet />
      </div>
    </div>
  );
}

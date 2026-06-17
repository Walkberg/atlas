import { Outlet } from "react-router-dom";
import { TabBar } from "@/features/tabs";
import { Sidebar } from "@/features/sidebar";

export function WorkspaceLayout() {
  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      {/* Tab bar */}
      <TabBar />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Page content */}
        <main className="flex-1 overflow-hidden flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

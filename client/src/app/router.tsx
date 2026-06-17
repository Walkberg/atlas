import { createBrowserRouter } from "react-router-dom";
import { WorkspaceLayout } from "@/features/workspace/WorkspaceLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: WorkspaceLayout,
    children: [
      {
        path: "notes/:pageId",
        lazy: () =>
          import("@/features/pages/pages/PageDetailPage").then((m) => ({
            Component: m.PageDetailPage,
          })),
      },
    ],
  },
]);

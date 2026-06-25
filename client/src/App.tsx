import { RouterProvider } from "react-router-dom";
import { PagesApiProvider, PagesProvider } from "@/features/pages";
import { BlocksApiProvider } from "@/features/blocks";
import { DatabasesApiProvider } from "@/features/databases";
import { TabsProvider } from "@/features/tabs";
import { router } from "@/app/router";

export default function App() {
  return (
    <TabsProvider>
      <PagesApiProvider>
        <PagesProvider>
          <BlocksApiProvider>
            <DatabasesApiProvider>
              <RouterProvider router={router} />
            </DatabasesApiProvider>
          </BlocksApiProvider>
        </PagesProvider>
      </PagesApiProvider>
    </TabsProvider>
  );
}

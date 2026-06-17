import { RouterProvider } from "react-router-dom";
import { PagesApiProvider, PagesProvider } from "@/features/pages";
import { BlocksApiProvider } from "@/features/blocks";
import { TabsProvider } from "@/features/tabs";
import { router } from "@/app/router";

export default function App() {
  return (
    <TabsProvider>
      <PagesApiProvider>
        <PagesProvider>
          <BlocksApiProvider>
            <RouterProvider router={router} />
          </BlocksApiProvider>
        </PagesProvider>
      </PagesApiProvider>
    </TabsProvider>
  );
}

import React from "react";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/shadcn/tabs";
import { cn } from "@/lib/utils";

export type TabDataType = {
  label: string;
  value: string;
  tabContentNode: React.ReactNode;
};

type ContentTabManagementProps = {
  tabData: TabDataType[];
  onTabChange?: (tab: string) => void;
};

function ContentTabManagement({
  tabData,
  onTabChange,
}: ContentTabManagementProps) {
  return (
    <Tabs
      defaultValue={tabData[0].value}
      className="w-full h-full"
      onValueChange={onTabChange}
    >
      <div className="flex items-center justify-between py-2 px-6 bg-white border-b">
        <div className="flex gap-2 items-center">
          <TabsList className={cn("grid", `grid-cols-${tabData.length}`)}>
            {tabData.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>
        <>
          {tabData.map((tab) => (
            <TabsContent value={tab.value} key={tab.value} className={"data-[state=inactive]:hidden"}>
              {tab.tabContentNode}
            </TabsContent>
          ))}
        </>
    </Tabs>
  );
}

export default ContentTabManagement;

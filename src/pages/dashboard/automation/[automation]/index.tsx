import AgentsLayout from "@/components/layouts/agents-layout";
import AutomationLayout from "@/components/layouts/automation-layout";
import { AutomationCanvas } from "@/components/automation/automation-canvas";
import { ReactElement } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AutomationProvider, useAutomation } from "@/contexts/automation-context";

function AutomationHomeContent() {
  const { selectedTab } = useAutomation();

  return (
    <Tabs className="flex-1" value={selectedTab}>
      <TabsContent value="canvas" className="h-full">
        <AutomationCanvas />
      </TabsContent>
      <TabsContent value="runLogs" className="w-full h-full p-6">
        Run Logs Content
      </TabsContent>
    </Tabs>
  );
}

export default function AutomationHomePage() {
  return <AutomationHomeContent />;
}

AutomationHomePage.getLayout = function getLayout(page: ReactElement) {
    return (
        <AutomationProvider>
          <AgentsLayout>
            <AutomationLayout>
              <AutomationHomeContent />
            </AutomationLayout>
          </AgentsLayout>
        </AutomationProvider>
      );
};

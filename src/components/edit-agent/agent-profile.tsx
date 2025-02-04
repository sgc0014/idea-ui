import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AgentChatSvg from "../../../public/images/agentChatSvg";

export default function AgentProfile() {
  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <AgentChatSvg />
        </div>
        <span className="text-base font-medium">Payment Tracking Agent</span>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Language Model</Label>
          {/* <Input value="GPT-4o" readOnly /> */}
          <p>GPT-4o</p>
        </div>

        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Agent Description</Label>
          <Textarea
            className="bg-transparent"
            defaultValue="Effortlessly track invoices, monitor payments, send reminders, and generate reports—all in one tool to simplify workflows and enhance cash flow management."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-gray-500 text-sm">Agent Instruction</Label>
          <Textarea
            className="bg-transparent"
            defaultValue="Provide accurate, detailed responses to payment-related queries, including invoice statuses, overdue payments, payment reminders, and financial reports. Ensure clarity and precision when delivering information, and prioritize automation where possible to streamline workflows."
            rows={4}
          />
        </div>
      </div>

      {/* <div className="flex justify-end gap-2">
        <Button variant="outline">Discard</Button>
        <Button>Save</Button>
      </div> */}
    </div>
  );
}

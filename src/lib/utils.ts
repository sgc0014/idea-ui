import { Agent } from "@/components/agents-sidebar";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const agents: Agent[] = [
  {
    name: "Payment Tracking Agent",
    type: "Recent Used",
    id: "Payment-Tracking-Agent",
  },
  {
    name: "Inventory Management",
    type: "Recent Used",
    id: "Inventory-Management",
  },
  {
    name: "Supply Chain Analysis",
    type: "Recent Used",
    id: "Supply-Chain-Analysis",
  },
];

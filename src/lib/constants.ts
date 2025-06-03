import type { Status, Priority, Stage } from '@/types';

export const STATUSES: Status[] = ["Queued", "In Progress", "Paused", "Dropped", "Completed"];

export const PRIORITIES: Priority[] = [1, 2, 3, 4, 5];

export const DEFAULT_STAGES: Pick<Stage, 'name' | 'completed' | 'order'>[] = [
  { name: "Ideation", completed: false, order: 1 },
  { name: "Planning", completed: false, order: 2 },
  { name: "Development", completed: false, order: 3 },
  { name: "Testing", completed: false, order: 4 },
  { name: "Deployment", completed: false, order: 5 },
];

export const STATUS_COLORS: Record<Status, string> = {
  "Queued": "bg-blue-500",
  "In Progress": "bg-yellow-500",
  "Paused": "bg-gray-500",
  "Dropped": "bg-red-500",
  "Completed": "bg-green-500",
};

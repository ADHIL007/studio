export type Status = "Queued" | "In Progress" | "Paused" | "Dropped" | "Completed";

export type Priority = 1 | 2 | 3 | 4 | 5; // Example: 1=Highest, 5=Lowest

export interface Stage {
  id: string;
  name: string;
  completed: boolean;
  order: number;
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string; // Markdown supported
  tags: string[];
  priority: Priority;
  status: Status;
  stages: Stage[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  notes?: string; // Markdown supported
  // history?: Array<{ timestamp: string; change: string }>; // For tracking changes
}

export interface AISuggestions {
  tags: string[];
  subtasks: string[];
}

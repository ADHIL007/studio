
import type { ProjectIdea } from '@/types';
import { DEFAULT_STAGES } from './constants';

let ideaCounter = 0;
export const createId = (): string => `idea-${Date.now()}-${ideaCounter++}-${Math.random().toString(36).substr(2, 9)}`;

export const INITIAL_MOCK_IDEAS: ProjectIdea[] = [
  {
    id: createId(),
    title: "AI-Powered Code Review Tool",
    description: "A tool that uses AI to automatically review code, suggest improvements, and identify potential bugs. Supports multiple programming languages.",
    tags: ["ai", "developer tool", "code quality"],
    priority: 1,
    status: "In Progress",
    stages: DEFAULT_STAGES.map((stage, index) => ({ 
      ...stage, 
      id: `stage-mock-1-${index + 1}`,
      completed: index < 2 // First two stages completed
    })),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(), // 1 day ago
    notes: "### Key Features:\n- Real-time feedback\n- Integration with GitHub\n- Customizable rule sets"
  },
  {
    id: createId(),
    title: "Personal Portfolio Website V3",
    description: "Rewrite personal portfolio using Next.js, Tailwind CSS, and deploy on Vercel. Focus on clean design and showcasing recent projects.",
    tags: ["web development", "portfolio", "nextjs", "tailwindcss"],
    priority: 2,
    status: "Queued",
    stages: DEFAULT_STAGES.map((stage, index) => ({ ...stage, id: `stage-mock-2-${index + 1}` })),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: createId(),
    title: "Mobile Recipe App",
    description: "A cross-platform mobile app for discovering and saving recipes. Users can create shopping lists and share recipes.",
    tags: ["mobile", "react native", "food", "lifestyle"],
    priority: 3,
    status: "Paused",
    stages: DEFAULT_STAGES.map((stage, index) => ({ 
      ...stage, 
      id: `stage-mock-3-${index + 1}`,
      completed: index < 1 // First stage completed
    })),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(), // 10 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
  },
  {
    id: createId(),
    title: "Open Source Documentation Linter",
    description: "A linter to check for consistency and style in Markdown documentation files for open source projects.",
    tags: ["open source", "documentation", "linter", "markdown"],
    priority: 2,
    status: "Completed",
    stages: DEFAULT_STAGES.map((stage, index) => ({ ...stage, id: `stage-mock-4-${index + 1}`, completed: true })),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), // 7 days ago
  },
];

"use client";

import { IdeaForm } from '@/components/ideas/idea-form';
import { useRouter } from 'next/navigation';
import type { ProjectIdea, Stage } from '@/types';
import { MOCK_IDEAS } from '@/lib/mock-data'; // Temporary: to add to mock data
import { DEFAULT_STAGES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';

export default function NewIdeaPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleCreateIdea = (data: Omit<ProjectIdea, 'id' | 'createdAt' | 'updatedAt' | 'stages'> & { customStages?: string[] }) => {
    const newId = `idea-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    let stages: Stage[];
    if (data.customStages && data.customStages.length > 0) {
      stages = data.customStages.map((name, index) => ({
        id: `stage-${newId}-${index}`,
        name,
        completed: false,
        order: index + 1,
      }));
    } else {
      stages = DEFAULT_STAGES.map((stage, index) => ({
        ...stage,
        id: `stage-${newId}-${index}`,
      }));
    }

    const newIdea: ProjectIdea = {
      ...data,
      id: newId,
      createdAt: now,
      updatedAt: now,
      stages,
    };

    // This is where you would typically send data to a backend or local storage.
    // For this example, we'll log it and (conceptually) add to MOCK_IDEAS if it were mutable state.
    // In a real app, MOCK_IDEAS would be replaced by a state management solution.
    console.log("New Idea Created:", newIdea);
    MOCK_IDEAS.push(newIdea); // Note: This won't persist across page loads or re-renders effectively without proper state management.


    toast({
      title: "Idea Created!",
      description: `"${newIdea.title}" has been added to your list.`,
    });
    router.push('/'); // Navigate back to dashboard
  };

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-headline mb-6">Add New Project Idea</h1>
        <IdeaForm onSubmit={handleCreateIdea} />
      </div>
    </div>
  );
}

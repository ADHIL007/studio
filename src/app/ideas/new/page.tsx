
"use client";

import { IdeaForm } from '@/components/ideas/idea-form';
import { useRouter } from 'next/navigation';
import type { ProjectIdea, Stage } from '@/types';
import { createId } from '@/lib/mock-data'; // Use createId from mock-data
import { DEFAULT_STAGES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { getCookie, setCookie } from '@/lib/cookie-utils';
import * as React from 'react';

const COOKIE_NAME = 'projectIdeas';

export default function NewIdeaPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleCreateIdea = (data: Omit<ProjectIdea, 'id' | 'createdAt' | 'updatedAt' | 'stages'> & { customStages?: string[] }) => {
    const newId = createId(); 
    const now = new Date().toISOString();
    
    let projectStages: Stage[];
    if (data.customStages && data.customStages.length > 0) {
      projectStages = data.customStages.map((name, index) => ({
        id: `stage-${newId}-${index}`,
        name,
        completed: false,
        order: index + 1,
      }));
    } else {
      projectStages = DEFAULT_STAGES.map((stage, index) => ({
        ...stage,
        id: `stage-${newId}-${index}`,
      }));
    }

    // Destructure form data to separate customStages from core ProjectIdea fields
    const { customStages, ...coreIdeaData } = data;

    const newIdea: ProjectIdea = {
      ...coreIdeaData, // Contains title, description, tags, priority, status
      id: newId,
      createdAt: now,
      updatedAt: now,
      stages: projectStages, // Use the correctly built stages array
    };

    const ideasFromCookie = getCookie(COOKIE_NAME);
    let currentIdeas: ProjectIdea[] = [];
    if (ideasFromCookie) {
      try {
        currentIdeas = JSON.parse(ideasFromCookie);
      } catch (e) {
        console.error("Error parsing ideas from cookie:", e);
        // Potentially handle this error, e.g., by re-initializing or showing a message
      }
    }
    
    const updatedIdeas = [...currentIdeas, newIdea];
    setCookie(COOKIE_NAME, JSON.stringify(updatedIdeas), 7); // Save for 7 days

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

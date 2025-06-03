
import type { ProjectIdea } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Zap, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as React from 'react';

interface ActiveProjectCardProps {
  project?: ProjectIdea;
}

export function ActiveProjectCard({ project }: ActiveProjectCardProps) {
  if (!project) {
    return (
      <Card className="shadow-lg border-primary/50">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <Zap className="mr-2 h-5 w-5 text-primary" />
            No Active Project
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">There are no projects currently "In Progress".</p>
          <Button asChild className="mt-4">
            <Link href="/ideas/new">Start a New Idea</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const completedStagesCount = project.stages.filter(s => s.completed).length;
  const totalStagesCount = project.stages.length;
  // currentStage is the first stage that is not completed, or the last stage if all are completed.
  const currentStage = project.stages.find(stage => !stage.completed) || (totalStagesCount > 0 ? project.stages[totalStagesCount - 1] : null);
  const isProjectCompleted = totalStagesCount > 0 && completedStagesCount === totalStagesCount;

  return (
    <Card className="shadow-lg border-primary/50 bg-card">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="font-headline text-xl flex items-center">
            <Zap className="mr-2 h-5 w-5 text-primary" />
            Active Project: {project.title}
          </CardTitle>
           <Button asChild variant="default" size="sm">
            <Link href={`/ideas/${project.id}`}>
              View Details <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <CardDescription className="text-muted-foreground">{project.description.substring(0,150)}...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-6">Stage Progress</h3>
          {totalStagesCount > 0 ? (
            <div className="flex items-start overflow-x-auto pb-2 -mx-1">
              {project.stages.map((stage, index) => {
                const isLastStage = index === totalStagesCount - 1;
                // isCurrentActiveStage is true if this stage is the first one not completed.
                const isCurrentActiveStage = !stage.completed && (index === 0 || (project.stages[index - 1]?.completed ?? false));

                return (
                  <React.Fragment key={stage.id}>
                    <div className="flex flex-col items-center text-center shrink-0 px-2">
                      <div
                        className={cn(
                          "h-7 w-7 rounded-full flex items-center justify-center border-2 relative mb-1.5",
                          stage.completed
                            ? "bg-primary border-primary"
                            : isCurrentActiveStage
                              ? "bg-primary/20 border-primary ring-2 ring-primary ring-offset-2 ring-offset-card animate-pulse" // Use ring-offset-card
                              : "bg-card border-muted-foreground/60", // Use bg-card for pending to contrast with card background
                        )}
                        title={stage.name}
                      >
                        {stage.completed && <Check className="h-4 w-4 text-primary-foreground" />}
                      </div>
                      <p
                        className={cn(
                          "text-xs w-18 sm:w-24 truncate leading-tight", // Adjusted width
                          stage.completed
                            ? "text-foreground font-medium"
                            : isCurrentActiveStage
                              ? "text-primary font-semibold"
                              : "text-muted-foreground"
                        )}
                        title={stage.name}
                      >
                        {stage.name}
                      </p>
                    </div>
                    {!isLastStage && (
                      <div
                        className={cn(
                          "flex-grow h-[2px] min-w-[1.5rem] sm:min-w-[2rem]", // Adjusted min-width and height
                          // Vertical alignment: (circle height / 2) - (line height / 2)
                          // circle h-7 (28px), line h-[2px]. mt = (28/2) - (2/2) = 14 - 1 = 13px. theme(spacing.3) is 12px.
                          "mt-[13px]", 
                          stage.completed ? "bg-primary" : "bg-muted-foreground/30"
                        )}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No stages defined for this project.</p>
          )}

          {isProjectCompleted && (
            <p className="text-sm font-medium text-green-500 mt-4 text-center">Project Completed!</p>
          )}
          {!isProjectCompleted && currentStage && ( // currentStage here means the stage to focus on
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Current Focus: <span className="font-medium text-foreground">{currentStage.name}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

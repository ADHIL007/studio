
import type { ProjectIdea } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
// import { Progress } from '@/components/ui/progress'; // No longer needed
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Zap, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as React from 'react'; // Added React import for React.Fragment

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
  const currentStage = project.stages.find(stage => !stage.completed) || (totalStagesCount > 0 ? project.stages[totalStagesCount - 1] : null);
  const isProjectCompleted = totalStagesCount > 0 && completedStagesCount === totalStagesCount;

  return (
    <Card className="shadow-lg border-primary/50">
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
            <div className="flex items-start overflow-x-auto pb-2">
              {project.stages.map((stage, index) => {
                const isLastStage = index === totalStagesCount - 1;
                const isCurrentActiveStage = !stage.completed && (index === 0 || (project.stages[index - 1]?.completed ?? false));

                return (
                  <React.Fragment key={stage.id}>
                    <div className="flex flex-col items-center text-center shrink-0 px-1">
                      <div
                        className={cn(
                          "h-6 w-6 rounded-full flex items-center justify-center border-2 relative mb-1",
                          stage.completed ? "bg-primary border-primary" : "bg-background border-muted-foreground",
                          isCurrentActiveStage && "border-primary ring-2 ring-primary ring-offset-1 ring-offset-background animate-pulse"
                        )}
                        title={stage.name}
                      >
                        {stage.completed && <Check className="h-4 w-4 text-primary-foreground" />}
                      </div>
                      <p
                        className={cn(
                          "text-xs w-16 sm:w-20 truncate leading-tight",
                          stage.completed ? "text-foreground font-medium" : "text-muted-foreground",
                          isCurrentActiveStage && "text-primary font-semibold"
                        )}
                        title={stage.name}
                      >
                        {stage.name}
                      </p>
                    </div>
                    {!isLastStage && (
                      <div
                        className={cn(
                          "flex-grow h-1 mt-[0.625rem]", // Aligns line center with circle center (10px margin-top)
                          "min-w-[1rem] sm:min-w-[1.5rem]",
                          (stage.completed) ? "bg-primary" : "bg-muted"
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
            <p className="text-sm font-medium text-green-400 mt-4 text-center">Project Completed!</p>
          )}
          {!isProjectCompleted && currentStage && (
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Current Stage: <span className="font-medium text-foreground">{currentStage.name}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

    
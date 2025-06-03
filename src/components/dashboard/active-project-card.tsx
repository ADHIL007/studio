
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
        <CardDescription className="text-muted-foreground line-clamp-3">{project.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Stage Progress</h3>
          {totalStagesCount > 0 ? (
            <div className="flex items-start overflow-x-auto pb-2 pt-1">
              {project.stages.map((stage, index) => {
                const isLastStage = index === totalStagesCount - 1;
                const isCurrentActiveStage = !stage.completed && (index === 0 || (project.stages[index - 1]?.completed ?? false));

                return (
                  <React.Fragment key={stage.id}>
                    <div className="flex flex-col items-center text-center shrink-0 px-1.5 sm:px-2">
                      <div
                        className={cn(
                          "h-7 w-7 rounded-full flex items-center justify-center border-2 relative mb-1.5",
                          stage.completed
                            ? "bg-primary border-primary text-primary-foreground"
                            : isCurrentActiveStage
                              ? "bg-green-100 dark:bg-green-900/60 border-green-500 ring-2 ring-green-500 ring-offset-2 ring-offset-card animate-pulse"
                              : "bg-card border-border",
                        )}
                        title={stage.name}
                      >
                        {stage.completed && <Check className="h-4 w-4" />}
                      </div>
                      <p
                        className={cn(
                          "text-xs min-w-0 max-w-[4.5rem] sm:max-w-[6rem] truncate leading-tight",
                          stage.completed
                            ? "text-foreground font-medium"
                            : isCurrentActiveStage
                              ? "text-green-600 dark:text-green-400 font-semibold"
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
                          "flex-grow h-[2px] min-w-[1rem] sm:min-w-[1.5rem]",
                          "mt-[13px]", 
                          stage.completed ? "bg-primary" : "bg-border"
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
          {!isProjectCompleted && currentStage && (
            <p className="text-sm text-muted-foreground mt-4 text-center break-words">
              Current Focus: <span className={cn("font-medium", isProjectCompleted ? "text-green-600 dark:text-green-400" : "text-green-600 dark:text-green-400")}>{currentStage.name}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

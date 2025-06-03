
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
        <CardDescription className="text-muted-foreground line-clamp-3">{project.description}</CardDescription> {/* Increased line-clamp for description */}
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Stage Progress</h3> {/* Reduced mb from 6 to 4 */}
          {totalStagesCount > 0 ? (
            <div className="flex items-start overflow-x-auto pb-2"> {/* Removed -mx-1, added small px if needed later */}
              {project.stages.map((stage, index) => {
                const isLastStage = index === totalStagesCount - 1;
                const isCurrentActiveStage = !stage.completed && (index === 0 || (project.stages[index - 1]?.completed ?? false));

                return (
                  <React.Fragment key={stage.id}>
                    <div className="flex flex-col items-center text-center shrink-0 px-1.5 sm:px-2"> {/* Adjusted padding */}
                      <div
                        className={cn(
                          "h-7 w-7 rounded-full flex items-center justify-center border-2 relative mb-1.5",
                          stage.completed
                            ? "bg-primary border-primary text-primary-foreground" // Added text-primary-foreground for checkmark
                            : isCurrentActiveStage
                              ? "bg-primary/30 border-primary ring-2 ring-primary ring-offset-2 ring-offset-card animate-pulse" // Darker bg for active
                              : "bg-muted border-border", // Pending stage style
                        )}
                        title={stage.name}
                      >
                        {stage.completed && <Check className="h-4 w-4" />} {/* Checkmark color inherited or use text-primary-foreground */}
                      </div>
                      <p
                        className={cn(
                          "text-xs min-w-0 max-w-[5rem] sm:max-w-[6.5rem] truncate leading-tight", // Adjusted max-width, added min-w-0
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
                          "flex-grow h-[2px] min-w-[1rem] sm:min-w-[1.5rem]", // Adjusted min-width for connector
                          "mt-[13px]", 
                          stage.completed ? "bg-primary" : "bg-border" // Connector line color based on prev stage completion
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
            <p className="text-sm text-muted-foreground mt-4 text-center break-words"> {/* Added break-words */}
              Current Focus: <span className="font-medium text-foreground">{currentStage.name}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

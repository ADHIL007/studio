import type { ProjectIdea } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Zap, ChevronRight } from 'lucide-react';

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

  const completedStages = project.stages.filter(stage => stage.completed).length;
  const totalStages = project.stages.length;
  const progressPercentage = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
  const currentStage = project.stages.find(stage => !stage.completed) || project.stages[totalStages -1];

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
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Stage Progress</h3>
          <div className="space-y-1">
            {project.stages.map(stage => (
              <div key={stage.id} className={`text-xs p-2 rounded-md ${stage.completed ? 'bg-green-500/20 text-green-300' : 'bg-accent text-accent-foreground'}`}>
                {stage.name} {stage.completed ? "(Completed)" : ""}
              </div>
            ))}
          </div>
          <Progress value={progressPercentage} className="w-full h-3 mt-3" aria-label={`${Math.round(progressPercentage)}% complete`} />
          <p className="text-sm text-muted-foreground mt-2">Overall: {Math.round(progressPercentage)}% complete</p>
          {currentStage && (
             <p className="text-sm text-muted-foreground mt-1">Current Stage: <span className="font-medium text-foreground">{currentStage.name}</span></p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

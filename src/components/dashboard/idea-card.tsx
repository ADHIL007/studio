import Link from 'next/link';
import type { ProjectIdea } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ideas/status-badge';
import { Badge } from '@/components/ui/badge'; // Added import
import { Tag, ExternalLink, Edit3, ChevronRight } from 'lucide-react';

interface IdeaCardProps {
  idea: ProjectIdea;
}

export function IdeaCard({ idea }: IdeaCardProps) {
  const completedStages = idea.stages.filter(stage => stage.completed).length;
  const totalStages = idea.stages.length;
  const progressPercentage = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
  const currentStage = idea.stages.find(stage => !stage.completed) || idea.stages[totalStages -1];

  return (
    <Card className="flex flex-col h-full shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-headline mb-1">{idea.title}</CardTitle>
          <StatusBadge status={idea.status} />
        </div>
        <CardDescription className="text-sm text-muted-foreground line-clamp-2">{idea.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <p className="text-xs text-muted-foreground">Progress ({completedStages}/{totalStages} stages)</p>
            <p className="text-xs font-semibold">{Math.round(progressPercentage)}%</p>
          </div>
          <Progress value={progressPercentage} aria-label={`${Math.round(progressPercentage)}% complete`} className="h-2"/>
          {currentStage && (
             <p className="text-xs text-muted-foreground mt-1">Current Stage: <span className="font-medium text-foreground">{currentStage.name}</span></p>
          )}
        </div>
        {idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {idea.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
            ))}
            {idea.tags.length > 3 && <Badge variant="secondary" className="text-xs">+{idea.tags.length - 3} more</Badge>}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4">
        <div className="flex justify-between w-full items-center">
          <p className="text-xs text-muted-foreground">Priority: {idea.priority}</p>
          <Button asChild variant="ghost" size="sm">
            <Link href={`/ideas/${idea.id}`} aria-label={`View details for ${idea.title}`}>
              Details <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}


"use client";

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { ProjectIdea, Stage, Status, Priority } from '@/types'; // Added Priority
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2, CheckCircle, Circle, PlusCircle, GripVertical, Save, Loader2 } from 'lucide-react'; // Added Loader2
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ideas/status-badge';
import { PRIORITIES, STATUSES } from '@/lib/constants';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { getCookie, setCookie } from '@/lib/cookie-utils';

const COOKIE_NAME = 'projectIdeas';

export default function IdeaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const id = typeof params.id === 'string' ? params.id : '';

  const [idea, setIdea] = React.useState<ProjectIdea | null>(null);
  const [editableIdea, setEditableIdea] = React.useState<Partial<ProjectIdea>>({});
  const [isEditingNotes, setIsEditingNotes] = React.useState(false);
  const [isEditingStages, setIsEditingStages] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (id) {
      setLoading(true);
      const ideasFromCookie = getCookie(COOKIE_NAME);
      let allIdeas: ProjectIdea[] = [];
      if (ideasFromCookie) {
        try {
          allIdeas = JSON.parse(ideasFromCookie);
        } catch (e) {
          console.error("Error parsing ideas from cookie:", e);
          toast({ title: "Error", description: "Could not load ideas.", variant: "destructive" });
          router.push('/');
          return;
        }
      }
      
      const foundIdea = allIdeas.find(i => i.id === id);
      if (foundIdea) {
        setIdea(foundIdea);
        setEditableIdea({ 
          ...foundIdea, 
          tags: Array.isArray(foundIdea.tags) ? [...foundIdea.tags] : [], 
          stages: foundIdea.stages ? foundIdea.stages.map(s => ({...s})) : []
        });
      } else {
        toast({ title: "Error", description: "Idea not found.", variant: "destructive" });
        router.push('/');
      }
      setLoading(false);
    }
  }, [id, router, toast]);

  if (loading) {
    return <div className="container mx-auto p-8 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto" /> Loading idea details...</div>;
  }

  if (!idea || !editableIdea.stages) { 
    return <div className="container mx-auto p-8 text-center">Idea data is not available.</div>;
  }
  
  const handleInputChange = (field: keyof ProjectIdea, value: any) => {
    setEditableIdea(prev => ({ ...prev, [field]: value }));
  };

  const handleStageToggle = (stageId: string) => {
    setEditableIdea(prev => ({
      ...prev,
      stages: prev.stages?.map(s => s.id === stageId ? { ...s, completed: !s.completed } : s)
    }));
  };
  
  const handleStageNameChange = (stageId: string, newName: string) => {
     setEditableIdea(prev => ({
      ...prev,
      stages: prev.stages?.map(s => s.id === stageId ? { ...s, name: newName } : s)
    }));
  };

  const handleAddStage = () => {
    const newStage: Stage = {
      id: `stage-new-${Date.now()}`,
      name: "New Stage",
      completed: false,
      order: (editableIdea.stages?.length || 0) + 1
    };
    setEditableIdea(prev => ({...prev, stages: [...(prev.stages || []), newStage]}));
  };

  const handleRemoveStage = (stageId: string) => {
    setEditableIdea(prev => ({
      ...prev,
      stages: prev.stages?.filter(s => s.id !== stageId)
    }));
  };

  const handleSaveChanges = () => {
    const ideasFromCookie = getCookie(COOKIE_NAME);
    let allIdeas: ProjectIdea[] = [];
    if (ideasFromCookie) {
      try {
        allIdeas = JSON.parse(ideasFromCookie);
      } catch (e) {
        console.error("Error parsing ideas from cookie during save:", e);
        toast({ title: "Error", description: "Could not save changes due to data inconsistency.", variant: "destructive" });
        return;
      }
    }

    const ideaIndex = allIdeas.findIndex(i => i.id === id);
    if (ideaIndex !== -1) {
      const currentIdea = allIdeas[ideaIndex];
      const updatedIdea: ProjectIdea = {
        ...currentIdea,
        ...editableIdea,
        updatedAt: new Date().toISOString(),
        // Ensure tags are properly formatted as an array of strings
        tags: Array.isArray(editableIdea.tags) 
              ? editableIdea.tags 
              : (typeof editableIdea.tags === 'string' 
                  ? editableIdea.tags.split(',').map(t => t.trim()).filter(t => t) 
                  : currentIdea.tags),
        stages: editableIdea.stages || currentIdea.stages,
      } as ProjectIdea; // Type assertion
      
      allIdeas[ideaIndex] = updatedIdea;
      setCookie(COOKIE_NAME, JSON.stringify(allIdeas), 7);
      setIdea(updatedIdea); // Update local state for display
    } else {
      toast({ title: "Error", description: "Could not find idea to update.", variant: "destructive" });
      return;
    }
    toast({ title: "Success", description: "Changes saved."});
    setIsEditingNotes(false);
    setIsEditingStages(false);
  };
  
  const completedStages = editableIdea.stages?.filter(stage => stage.completed).length || 0;
  const totalStages = editableIdea.stages?.length || 0;
  const progressPercentage = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;


  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <Button variant="outline" onClick={() => router.push('/')} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">{idea.title}</CardTitle>
              <CardDescription className="text-muted-foreground">{idea.description}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-headline text-xl">Notes</CardTitle>
              {!isEditingNotes && (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingNotes(true)}>
                  <Edit className="mr-2 h-4 w-4" /> Edit Notes
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {isEditingNotes ? (
                <Textarea
                  value={editableIdea.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={10}
                  className="font-code"
                />
              ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {editableIdea.notes || "No notes yet. Click 'Edit Notes' to add some."}
                </div>
              )}
            </CardContent>
            {isEditingNotes && (
              <CardFooter>
                <Button onClick={handleSaveChanges} size="sm"><Save className="mr-2 h-4 w-4"/> Save Notes</Button>
                <Button variant="ghost" size="sm" onClick={() => { setIsEditingNotes(false); setEditableIdea(prev => ({...prev, notes: idea.notes}));}}>Cancel</Button>
              </CardFooter>
            )}
          </Card>

          <Card>
             <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-headline text-xl">Development Stages</CardTitle>
               {!isEditingStages && (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingStages(true)}>
                  <Edit className="mr-2 h-4 w-4" /> Manage Stages
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {editableIdea.stages?.map((stage) => (
                <div key={stage.id} className="flex items-center justify-between mb-2 p-3 rounded-md border bg-card hover:bg-accent/10">
                  {isEditingStages ? (
                     <Input 
                        value={stage.name}
                        onChange={(e) => handleStageNameChange(stage.id, e.target.value)}
                        className="flex-grow mr-2 h-8"
                      />
                  ) : (
                    <span className={`flex-grow ${stage.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {stage.name}
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleStageToggle(stage.id)} aria-label={stage.completed ? 'Mark as incomplete' : 'Mark as complete'}>
                      {stage.completed ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    </Button>
                    {isEditingStages && (
                       <Button variant="ghost" size="icon" onClick={() => handleRemoveStage(stage.id)} aria-label="Delete stage">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {isEditingStages && (
                <Button variant="outline" size="sm" onClick={handleAddStage} className="mt-2">
                  <PlusCircle className="h-4 w-4 mr-2"/> Add Stage
                </Button>
              )}
            </CardContent>
             {isEditingStages && (
              <CardFooter>
                <Button onClick={handleSaveChanges} size="sm"><Save className="mr-2 h-4 w-4"/> Save Stages</Button>
                <Button variant="ghost" size="sm" onClick={() => { setIsEditingStages(false); setEditableIdea(prev => ({...prev, stages: idea.stages.map(s => ({...s}))}));}}>Cancel</Button>
              </CardFooter>
            )}
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-xl">Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Status</Label>
                <Select 
                  value={editableIdea.status} 
                  onValueChange={(value) => handleInputChange('status', value as Status)}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="mt-2"><StatusBadge status={editableIdea.status!} /></div>
              </div>

              <Separator />

              <div>
                <Label className="text-xs text-muted-foreground">Progress</Label>
                <Progress value={progressPercentage} className="w-full h-3 mt-1" aria-label={`${Math.round(progressPercentage)}% complete`} />
                <p className="text-sm text-muted-foreground mt-1">{Math.round(progressPercentage)}% complete ({completedStages}/{totalStages} stages)</p>
              </div>
              
              <Separator />

              <div>
                <Label htmlFor="priorityDetail" className="text-xs text-muted-foreground">Priority</Label>
                 <Select 
                  value={String(editableIdea.priority)} 
                  onValueChange={(value) => handleInputChange('priority', Number(value) as Priority)}
                >
                  <SelectTrigger id="priorityDetail"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map(p => <SelectItem key={p} value={String(p)}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <Separator />
              
              <div>
                <Label htmlFor="tagsDetail" className="text-xs text-muted-foreground">Tags (comma-separated)</Label>
                <Input 
                  id="tagsDetail"
                  value={Array.isArray(editableIdea.tags) ? editableIdea.tags.join(', ') : (typeof editableIdea.tags === 'string' ? editableIdea.tags : '')}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                />
                 <div className="flex flex-wrap gap-1 mt-2">
                  {(Array.isArray(editableIdea.tags) 
                    ? editableIdea.tags 
                    : (typeof editableIdea.tags === 'string' 
                        ? editableIdea.tags.split(',').map(t=>t.trim()).filter(t => t) 
                        : [])
                  ).map(tag => (
                    tag && <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-xs text-muted-foreground">Created: {new Date(idea.createdAt).toLocaleDateString()}</p>
                <p className="text-xs text-muted-foreground">Last Updated: {new Date(editableIdea.updatedAt || idea.updatedAt).toLocaleDateString()}</p>
              </div>
              <Button onClick={handleSaveChanges} className="w-full mt-2"><Save className="mr-2 h-4 w-4"/> Save All Changes</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-headline text-xl">History</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Activity log coming soon.</p></CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

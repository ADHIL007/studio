"use client";

import * as React from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { ProjectIdea, Priority, Status, AISuggestions } from '@/types';
import { DEFAULT_STAGES, PRIORITIES, STATUSES } from '@/lib/constants';
import { suggestTagsAndSubtasks } from '@/ai/flows/suggest-tags-and-subtasks';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Sparkles, Trash2, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  tags: z.string().optional(), // Comma-separated string initially
  priority: z.coerce.number().min(1).max(5) as z.ZodType<Priority>,
  status: z.enum(STATUSES as [Status, ...Status[]]),
  startImmediately: z.boolean().default(false),
  defineCustomStages: z.boolean().default(false),
  customStages: z.array(z.object({ name: z.string().min(1, "Stage name cannot be empty") })).optional(),
});

type IdeaFormValues = z.infer<typeof formSchema>;

interface IdeaFormProps {
  idea?: ProjectIdea; // For editing existing ideas
  onSubmit: (data: Omit<ProjectIdea, 'id' | 'createdAt' | 'updatedAt' | 'stages'> & { customStages?: string[] }) => void;
}

export function IdeaForm({ idea, onSubmit }: IdeaFormProps) {
  const { toast } = useToast();
  const [aiSuggestions, setAiSuggestions] = React.useState<AISuggestions | null>(null);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [showCustomStages, setShowCustomStages] = React.useState(false);

  const { control, handleSubmit, register, watch, setValue, formState: { errors } } = useForm<IdeaFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: idea?.title || "",
      description: idea?.description || "",
      tags: idea?.tags.join(", ") || "",
      priority: idea?.priority || 3,
      status: idea?.status || "Queued",
      startImmediately: idea?.status === "In Progress",
      defineCustomStages: false,
      customStages: DEFAULT_STAGES.map(s => ({ name: s.name })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "customStages",
  });

  const descriptionValue = watch("description");
  const currentTags = watch("tags") || "";

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (descriptionValue && descriptionValue.length > 50 && !idea) { // Only suggest for new ideas and longer descriptions
        handleSuggestTagsAndSubtasks();
      }
    }, 1500); // Debounce
    return () => clearTimeout(timer);
  }, [descriptionValue, idea]);

  const handleFormSubmit = (data: IdeaFormValues) => {
    const finalStatus = data.startImmediately ? "In Progress" : data.status;
    const tagsArray = data.tags ? data.tags.split(",").map(tag => tag.trim()).filter(tag => tag) : [];
    
    const submissionData: Omit<ProjectIdea, 'id' | 'createdAt' | 'updatedAt' | 'stages'> & { customStages?: string[] } = {
      title: data.title,
      description: data.description,
      tags: tagsArray,
      priority: data.priority,
      status: finalStatus,
    };

    if (data.defineCustomStages && data.customStages) {
      submissionData.customStages = data.customStages.map(s => s.name);
    }
    
    onSubmit(submissionData);
  };

  const handleSuggestTagsAndSubtasks = async () => {
    if (!descriptionValue) return;
    setIsSuggesting(true);
    setAiSuggestions(null);
    try {
      const result = await suggestTagsAndSubtasks({ description: descriptionValue });
      setAiSuggestions(result);
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
      toast({
        title: "AI Suggestion Error",
        description: "Could not fetch suggestions at this time.",
        variant: "destructive",
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  const addSuggestedTag = (tag: string) => {
    const currentTagsArray = currentTags.split(",").map(t => t.trim()).filter(t => t);
    if (!currentTagsArray.includes(tag)) {
      setValue("tags", [...currentTagsArray, tag].join(", "));
    }
  };
  
  const appendSubtaskToDescription = (subtask: string) => {
    setValue("description", `${descriptionValue}\n- ${subtask}`);
  };


  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">{idea ? 'Edit Idea' : 'Create New Idea'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} aria-invalid={errors.title ? "true" : "false"} />
            {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <Label htmlFor="description">Description (Markdown supported)</Label>
            <Textarea id="description" {...register("description")} rows={6} className="font-code" aria-invalid={errors.description ? "true" : "false"} />
            {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
          </div>

          {isSuggesting && (
            <Alert>
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertTitle>AI at Work!</AlertTitle>
              <AlertDescription>Generating helpful tags and subtasks based on your description...</AlertDescription>
            </Alert>
          )}

          {aiSuggestions && (
            <Card className="bg-accent/50">
              <CardHeader>
                <CardTitle className="text-base font-headline flex items-center">
                  <Sparkles className="h-4 w-4 mr-2 text-primary" /> AI Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiSuggestions.tags.length > 0 && (
                  <div>
                    <Label className="text-sm">Suggested Tags:</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {aiSuggestions.tags.map(tag => (
                        <Button key={tag} type="button" size="sm" variant="outline" onClick={() => addSuggestedTag(tag)}>
                          Add "{tag}"
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {aiSuggestions.subtasks.length > 0 && (
                  <div>
                    <Label className="text-sm">Suggested Subtasks (appends to description):</Label>
                     <div className="flex flex-wrap gap-2 mt-1">
                      {aiSuggestions.subtasks.map(subtask => (
                        <Button key={subtask} type="button" size="sm" variant="outline" onClick={() => appendSubtaskToDescription(subtask)}>
                          Add: "{subtask.length > 20 ? subtask.substring(0,20) + '...' : subtask}"
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}


          <div>
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input id="tags" {...register("tags")} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={(value) => field.onChange(Number(value) as Priority)} defaultValue={String(field.value)}>
                    <SelectTrigger id="priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map(p => <SelectItem key={p} value={String(p)}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div>
              <Label htmlFor="status">Initial Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={watch("startImmediately")}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.filter(s => s === "Queued" || s === "In Progress").map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Controller
              name="startImmediately"
              control={control}
              render={({ field }) => (
                <Switch
                  id="startImmediately"
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked)
                    if(checked) setValue("status", "In Progress"); else setValue("status", "Queued");
                  }}
                />
              )}
            />
            <Label htmlFor="startImmediately">Start working on this idea immediately (sets status to "In Progress")</Label>
          </div>
          
          <Separator />

          <div>
            <div className="flex items-center space-x-2 mb-2">
               <Controller
                name="defineCustomStages"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="defineCustomStages"
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);
                      setShowCustomStages(checked);
                    }}
                  />
                )}
              />
              <Label htmlFor="defineCustomStages">Define Custom Development Stages</Label>
            </div>
            {showCustomStages && (
              <Card className="p-4 bg-muted/30">
                <Label className="mb-2 block">Custom Stages (default stages will be used if empty)</Label>
                {fields.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2 mb-2">
                    <Input
                      {...register(`customStages.${index}.name`)}
                      placeholder={`Stage ${index + 1} name`}
                      className="flex-grow"
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove stage">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {errors.customStages && <p className="text-sm text-destructive mt-1">Each custom stage must have a name.</p>}
                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "" })}>
                  <PlusCircle className="h-4 w-4 mr-2" /> Add Stage
                </Button>
                <p className="text-xs text-muted-foreground mt-2">User-defined and reorderable (reordering not implemented in this form).</p>
              </Card>
            )}
          </div>


        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => window.history.back()}>Cancel</Button>
        <Button type="submit">{idea ? 'Save Changes' : 'Create Idea'}</Button>
      </div>
    </form>
  );
}


"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation'; // Import usePathname
import type { ProjectIdea, Status } from '@/types';
import { INITIAL_MOCK_IDEAS } from '@/lib/mock-data'; 
import { STATUSES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { IdeaCard } from '@/components/dashboard/idea-card';
import { ActiveProjectCard } from '@/components/dashboard/active-project-card';
import { PlusCircle, Filter } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getCookie, setCookie } from '@/lib/cookie-utils';
import { Loader2 } from 'lucide-react'; 

const COOKIE_NAME = 'projectIdeas';

export default function HomePage() {
  const [ideas, setIdeas] = React.useState<ProjectIdea[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filterStatus, setFilterStatus] = React.useState<Status | "All">("All");
  const pathname = usePathname(); // Get current pathname

  React.useEffect(() => {
    setLoading(true); // Indicate loading when effect runs
    const ideasFromCookie = getCookie(COOKIE_NAME);
    if (ideasFromCookie) {
      try {
        setIdeas(JSON.parse(ideasFromCookie));
      } catch (e) {
        console.error("Error parsing ideas from cookie:", e);
        setIdeas(INITIAL_MOCK_IDEAS);
        setCookie(COOKIE_NAME, JSON.stringify(INITIAL_MOCK_IDEAS), 7);
      }
    } else {
      setIdeas(INITIAL_MOCK_IDEAS);
      setCookie(COOKIE_NAME, JSON.stringify(INITIAL_MOCK_IDEAS), 7);
    }
    setLoading(false);
  }, [pathname]); // Add pathname to dependency array

  const activeProject = React.useMemo(
    () => ideas.find(idea => idea.status === "In Progress"),
    [ideas]
  );

  const filteredIdeas = React.useMemo(() => {
    if (filterStatus === "All") {
      return ideas.filter(idea => idea.status !== "In Progress"); 
    }
    return ideas.filter(idea => idea.status === filterStatus && idea.status !== "In Progress");
  }, [ideas, filterStatus]);

  if (loading) {
    return (
      <div className="container mx-auto p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
        <p className="text-lg text-muted-foreground">Loading your brilliant ideas...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <section className="mb-8">
        <ActiveProjectCard project={activeProject} />
      </section>

      <section>
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h2 className="text-2xl font-headline">Idea Queue</h2>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter: {filterStatus}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuRadioGroup value={filterStatus} onValueChange={(value) => setFilterStatus(value as Status | "All")}>
                  <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                  <DropdownMenuSeparator />
                  {STATUSES.map((status) => (
                    <DropdownMenuRadioItem key={status} value={status}>
                      {status}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button asChild>
              <Link href="/ideas/new">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Idea
              </Link>
            </Button>
          </div>
        </div>

        {filteredIdeas.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIdeas.map(idea => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground text-lg">
              No ideas in the queue match your filter.
            </p>
            {filterStatus !== "All" && (
                <Button variant="link" onClick={() => setFilterStatus("All")}>Clear filter</Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProject } from "@/hooks/use-project";
import { CreateProjectDialog } from "./CreateProjectDialog";

export function ProjectSwitcher() {
  const { currentProject, projects, switchProject } = useProject();
  const [open, setOpen] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const handleSelect = (project) => {
    switchProject(project._id || project.id);
    setOpen(false);
  };

  const handleNewProject = () => {
    setOpen(false);
    setShowCreateDialog(true);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-[200px] justify-between"
          >
            <span className="truncate">
              {currentProject ? currentProject.name : "Select Project..."}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0">
          <div className="p-2 space-y-1">
            {projects.map((project) => (
              <button
                key={project._id || project.id}
                onClick={() => handleSelect(project)}
                className={cn(
                  "flex items-center justify-between w-full rounded px-2 py-1.5 text-sm hover:bg-accent transition-colors",
                  (currentProject?._id === project._id || currentProject?.id === project.id) && "bg-accent"
                )}
              >
                <span className="truncate">{project.name}</span>
                {(currentProject?._id === project._id || currentProject?.id === project.id) && (
                  <Check className="h-4 w-4 text-primary shrink-0" />
                )}
              </button>
            ))}
            <div className="border-t mt-2 pt-2">
              <button
                className="flex items-center w-full rounded px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                onClick={handleNewProject}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <CreateProjectDialog 
        open={showCreateDialog} 
        onOpenChange={setShowCreateDialog} 
      />
    </>
  );
}

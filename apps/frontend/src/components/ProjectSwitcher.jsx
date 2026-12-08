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
            variant="ghost"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between hover:bg-accent rounded-xl px-4 h-12 border border-border shadow-sm transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0"></div>
              <span className="truncate font-bold text-foreground tracking-tight">
                {currentProject ? currentProject.name : "Select Realm..."}
              </span>
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-muted-foreground/50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] p-2 border-border rounded-2xl shadow-2xl shadow-foreground/5 bg-card ml-4">
          <div className="space-y-1">
            <div className="px-3 py-2">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Available Realms</p>
            </div>
            {projects.map((project) => (
              <button
                key={project._id || project.id}
                onClick={() => handleSelect(project)}
                className={cn(
                  "flex items-center justify-between w-full rounded-xl px-4 py-3 text-sm font-bold transition-all group",
                  (currentProject?._id === project._id || currentProject?.id === project.id) 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <span className="truncate">{project.name}</span>
                {(currentProject?._id === project._id || currentProject?.id === project.id) && (
                  <Check className="h-4 w-4 text-primary shrink-0" />
                )}
              </button>
            ))}
            <div className="border-t border-border mt-2 pt-2">
              <button
                className="flex items-center w-full rounded-xl px-4 py-3 text-xs font-bold text-primary hover:bg-primary/10 transition-all"
                onClick={handleNewProject}
              >
                <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center mr-3">
                  <Plus className="h-3 w-3" />
                </div>
                INITIALIZE NEW REALM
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

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useProject } from "@/hooks/use-project";
import { useToast } from "@/hooks/use-toast";

export function CreateProjectDialog({ open, onOpenChange }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { addProject } = useProject();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      setLoading(true);
      await addProject({ name, description });
      toast({
        title: "Success!",
        description: "Project created successfully",
      });
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create project",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden bg-card transition-colors duration-200">
        <form onSubmit={handleSubmit}>
          <div className="p-10 space-y-8">
            <DialogHeader className="space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <DialogTitle className="text-2xl font-black tracking-tight text-foreground uppercase">New Realm Protocol</DialogTitle>
              <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Initialize a new environment for telemetry tracking.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-2">
              <div className="space-y-3">
                <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Project Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Operation Deepstar"
                  className="h-14 border-none bg-muted rounded-2xl px-6 font-bold text-foreground focus-visible:ring-1 focus-visible:ring-primary transition-all"
                  required
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="description" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Mission briefing (Optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Scope of work and technical objectives..."
                  className="min-h-[120px] p-6 border-none bg-muted rounded-3xl font-medium text-foreground focus-visible:ring-1 focus-visible:ring-primary transition-all outline-none resize-none"
                />
              </div>
            </div>

            <DialogFooter className="gap-3 sm:justify-start">
              <Button 
                type="submit" 
                disabled={loading || !name}
                className="h-14 px-10 bg-primary text-primary-foreground rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl shadow-primary/10 border-none"
              >
                {loading ? "INITIALIZING..." : "INITIALIZE REALM"}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => onOpenChange(false)}
                className="h-14 px-8 rounded-2xl font-bold text-muted-foreground hover:bg-muted transition-all"
              >
                ABORT
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

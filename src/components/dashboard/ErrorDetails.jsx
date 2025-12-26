import { useState } from "react";
import { ChevronDown, ChevronRight, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export function ErrorDetails({ error: initialError, members }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState(initialError);
  const { toast } = useToast();

  const handleStatusChange = (newStatus) => {
    setError(prev => ({ ...prev, status: newStatus }));
    toast({ title: "Status updated successfully" });
  };

  const handleAssignChange = (userId) => {
    setError(prev => ({ ...prev, assigned_to: userId }));
    toast({ title: "Member assigned successfully" });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'destructive';
      case 'Investigating': return 'default';
      case 'Resolved': return 'secondary';
      case 'Ignored': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="border border-border rounded-lg">
      <div
        className="flex items-start gap-4 p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="bg-destructive/10 p-2 rounded">
          <AlertCircle className="h-4 w-4 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className="font-medium text-sm truncate">{error.message}</p>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant={getStatusColor(error.status)}>{error.status}</Badge>
              <span className="text-xs text-muted-foreground">x{error.occurrence_count}</span>
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {error.device} • {new Date(error.first_seen).toLocaleString()}
          </p>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-border p-4 space-y-4 bg-muted/30">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <Select value={error.status} onValueChange={handleStatusChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New">New</SelectItem>
                  <SelectItem value="Investigating">Investigating</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                  <SelectItem value="Ignored">Ignored</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Assign To</label>
              <Select value={error.assigned_to || ""} onValueChange={handleAssignChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.user_id}>
                      {member.name || member.user_id.slice(0, 8)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">URL</p>
              <p className="text-sm font-mono">{error.url || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Location</p>
              <p className="text-sm">Line {error.line}, Column {error.column}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Session ID</p>
              <p className="text-sm font-mono text-xs">{error.session_id}</p>
            </div>
            {error.browser && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Browser Info</p>
                <p className="text-sm">{JSON.stringify(error.browser, null, 2)}</p>
              </div>
            )}
            {error.metadata && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Metadata</p>
                <pre className="text-xs bg-background p-2 rounded border overflow-auto max-h-40">
                  {JSON.stringify(error.metadata, null, 2)}
                </pre>
              </div>
            )}
            {error.stack && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Stack Trace</p>
                <pre className="text-xs bg-background p-2 rounded border overflow-auto max-h-60 font-mono">
                  {error.stack}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

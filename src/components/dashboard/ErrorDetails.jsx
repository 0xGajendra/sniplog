import { useState } from "react";
import { ChevronDown, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

export function ErrorDetails({ error: initialError, members = [], onStatusChange }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState(initialError);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      const errorId = error._id || error.id;
      await api.updateErrorStatus(errorId, { status: newStatus });
      setError(prev => ({ ...prev, status: newStatus }));
      toast({ title: "Status updated successfully" });
      if (onStatusChange) onStatusChange();
    } catch (err) {
      toast({ title: "Failed to update status", variant: "destructive" });
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignChange = async (userId) => {
    try {
      setUpdating(true);
      const errorId = error._id || error.id;
      const assignedTo = userId === "" ? null : userId;
      await api.updateErrorStatus(errorId, { assignedTo });
      setError(prev => ({ ...prev, assignedTo }));
      toast({ title: assignedTo ? "Member assigned successfully" : "Unassigned" });
      if (onStatusChange) onStatusChange();
    } catch (err) {
      toast({ title: "Failed to assign member", variant: "destructive" });
    } finally {
      setUpdating(false);
    }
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

  const getAssignedMember = () => {
    if (!error.assignedTo) return null;
    return members.find(m =>
      (m._id || m.user?._id || m.id) === error.assignedTo ||
      m.user?._id === error.assignedTo
    );
  };

  const assignedMember = getAssignedMember();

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
              <span className="text-xs text-muted-foreground">x{error.occurrenceCount || error.occurrence_count}</span>
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {error.device} • {new Date(error.firstSeen || error.first_seen).toLocaleString()}
          </p>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-border p-4 space-y-4 bg-muted/30">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <Select value={error.status} onValueChange={handleStatusChange} disabled={updating}>
                <SelectTrigger className="mt-1">
                  {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <SelectValue />}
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
              <Select
                value={error.assignedTo || ""}
                onValueChange={handleAssignChange}
                disabled={updating || members.length === 0}
              >
                <SelectTrigger className="mt-1">
                  {updating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <SelectValue placeholder="Unassigned" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {members.map((member) => {
                    const user = member.user || member;
                    const id = user._id || user.id;
                    const name = user.name || user.email || id?.slice(0, 8);
                    return (
                      <SelectItem key={id} value={id}>
                        {name}
                      </SelectItem>
                    );
                  })}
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
              <p className="text-sm font-mono text-xs">{error.sessionId || error.session_id}</p>
            </div>
            {error.browser && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Browser Info</p>
                <p className="text-sm">
                  {typeof error.browser === 'object'
                    ? `${error.browser.name || 'Unknown'} on ${error.browser.os || 'Unknown'}`
                    : error.browser}
                </p>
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

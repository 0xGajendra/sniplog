import { useState } from 'react';
import { ChevronRight, ChevronDown, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/lib/api';

export function ErrorItem({ error, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(error.status || 'New');
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      const errorId = error._id || error.id;
      await api.updateErrorStatus(errorId, { status: newStatus });
      setStatus(newStatus);
      if (onStatusChange) {
        onStatusChange();
      }
    } catch (error) {
      console.error('Failed to update error status:', error);
      // Revert on error (optional)
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New':
        return 'destructive';
      case 'Investigating':
        return 'default';
      case 'Resolved':
        return 'secondary';
      case 'Ignored':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleString();
  };

  // Format browser info safely
  const getBrowserInfo = () => {
    if (!error.browser) return 'Unknown browser';

    if (typeof error.browser === 'string') {
      return error.browser;
    }

    if (typeof error.browser === 'object') {
      const { name, version, os } = error.browser;
      return `${name || 'Unknown'} ${version || ''} on ${os || 'Unknown OS'}`.trim();
    }

    return 'Unknown browser';
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div
        className="flex items-start gap-4 p-4 hover:bg-accent/50 cursor-pointer transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="bg-destructive/10 p-2 rounded shrink-0">
          <AlertCircle className="h-4 w-4 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-sm font-medium truncate">{error.message || 'Unknown Error'}</p>
            {expanded ? (
              <ChevronDown className="h-4 w-4 shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{getBrowserInfo()}</span>
            <span>•</span>
            <span>{formatDate(error.lastSeen || error.last_seen)}</span>
            {(error.occurrenceCount || error.occurrence_count) && (
              <>
                <span>•</span>
                <span>x{error.occurrenceCount || error.occurrence_count} occurrences</span>
              </>
            )}
          </div>
        </div>
        <Badge variant={getStatusColor(status)} className="shrink-0">
          {status}
        </Badge>
      </div>

      {expanded && (
        <div className="border-t border-border p-4 bg-muted/20 space-y-4">
          <div>
            <p className="text-xs font-medium mb-2">Status</p>
            <Select value={status} onValueChange={handleStatusChange} disabled={updating}>
              <SelectTrigger className="w-full">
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

          {error.url && (
            <div>
              <p className="text-xs font-medium mb-1">URL</p>
              <p className="text-xs font-mono text-muted-foreground break-all">{error.url}</p>
            </div>
          )}

          {error.device && (
            <div>
              <p className="text-xs font-medium mb-1">Device</p>
              <p className="text-xs text-muted-foreground">{error.device}</p>
            </div>
          )}

          {(error.sessionId || error.session_id) && (
            <div>
              <p className="text-xs font-medium mb-1">Session ID</p>
              <p className="text-xs font-mono text-muted-foreground break-all">
                {error.sessionId || error.session_id}
              </p>
            </div>
          )}

          {error.browser && typeof error.browser === 'object' && (
            <div>
              <p className="text-xs font-medium mb-1">Browser Details</p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Name: {error.browser.name || 'Unknown'}</p>
                <p>Version: {error.browser.version || 'Unknown'}</p>
                <p>OS: {error.browser.os || 'Unknown'}</p>
              </div>
            </div>
          )}

          {error.line && error.column && (
            <div>
              <p className="text-xs font-medium mb-1">Location</p>
              <p className="text-xs text-muted-foreground">
                Line {error.line}, Column {error.column}
              </p>
            </div>
          )}

          {error.stack && (
            <div>
              <p className="text-xs font-medium mb-1">Stack Trace</p>
              <pre className="text-xs bg-background p-2 rounded overflow-x-auto border border-border max-h-48">
                {error.stack}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

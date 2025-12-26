import { useState } from 'react';
import { ChevronRight, ChevronDown, AlertCircle, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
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
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBrowserInfo = () => {
    if (!error.browser) return 'Unknown Node';
    if (typeof error.browser === 'string') return error.browser;
    if (typeof error.browser === 'object') {
      const { name, os } = error.browser;
      return `${name || 'Agent'} / ${os || 'System'}`;
    }
    return 'Unknown Node';
  };

  return (
    <div className="group border-none bg-transparent py-4 transition-all overflow-hidden">
      <div
        className="flex items-center gap-6 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
          status === 'New' ? "bg-red-500/10 text-red-500" : 
          status === 'Investigating' ? "bg-blue-500/10 text-blue-500" : 
          "bg-muted text-muted-foreground"
        )}>
          <Zap className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h4 className="font-bold text-foreground truncate tracking-tight">{error.message || 'Unknown Exception'}</h4>
            <Badge className={cn(
              "rounded-full px-3 py-0.5 font-bold text-[9px] uppercase tracking-widest border-none",
              status === 'New' ? "bg-red-500/10 text-red-600" : 
              status === 'Investigating' ? "bg-blue-500/10 text-blue-600" : 
              "bg-muted text-muted-foreground"
            )}>
              {status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-border"></span>
              {getBrowserInfo()}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-border"></span>
              {formatDate(error.lastSeen || error.last_seen)}
            </span>
            {(error.occurrenceCount || error.occurrence_count) > 1 && (
              <span className="flex items-center gap-1.5 text-primary">
                <span className="w-1 h-1 rounded-full bg-primary/40"></span>
                {error.occurrenceCount || error.occurrence_count} EVENTS
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-4">
          <div className="px-3 py-1 bg-muted rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-[10px] font-bold text-muted-foreground">ID: {String(error._id || error.id).slice(-6).toUpperCase()}</p>
          </div>
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground/30" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-6 ml-16 p-8 bg-muted/30 rounded-3xl space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">Lifecycle Protocol</Label>
                <Select value={status} onValueChange={handleStatusChange} disabled={updating}>
                  <SelectTrigger className="w-full h-11 border-none bg-card rounded-xl shadow-sm font-bold text-xs px-4">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-none shadow-2xl rounded-2xl p-2 bg-card">
                    <SelectItem value="New" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">New Detection</SelectItem>
                    <SelectItem value="Investigating" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">In Analysis</SelectItem>
                    <SelectItem value="Resolved" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">Case Resolved</SelectItem>
                    <SelectItem value="Ignored" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">Suppressed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error.url && (
                <div>
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Endpoint Origin</Label>
                  <p className="text-xs font-mono bg-card p-3 rounded-xl border border-border text-foreground break-all">{error.url}</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {error.browser && typeof error.browser === 'object' && (
                <div>
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">Agent Signature</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-card p-4 rounded-2xl border border-border">
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase mb-1">Binary</p>
                      <p className="text-xs font-bold text-foreground">{error.browser.name}</p>
                    </div>
                    <div className="bg-card p-4 rounded-2xl border border-border">
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase mb-1">Architecture</p>
                      <p className="text-xs font-bold text-foreground">{error.browser.os}</p>
                    </div>
                  </div>
                </div>
              )}

              {error.device && (
                <div>
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Machine Identifier</Label>
                  <p className="text-xs font-bold text-foreground px-4 py-3 bg-card rounded-xl border border-border">{error.device}</p>
                </div>
              )}
            </div>
          </div>

          {error.stack && (
            <div>
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">Logic Trace</Label>
              <div className="relative group">
                <pre className="text-[11px] font-mono leading-relaxed bg-zinc-950 text-zinc-300 p-8 rounded-3xl overflow-x-auto max-h-[400px] shadow-2xl border border-white/5">
                  {error.stack}
                </pre>
                <div className="absolute top-4 right-4 animate-pulse">
                  <div className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, AlertCircle, Sun, Moon, X, Clock, Globe, Laptop, Fingerprint, Activity, Tag, Bug } from "lucide-react";
import { useProject } from "@/hooks/use-project";
import { useTheme } from "@/contexts/ThemeContext";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetClose
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const safeStringify = (obj) => {
  const cache = new Set();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (value.nodeType) return `[DOM Node: ${value.nodeName}]`;
      if (cache.has(value)) return '[Circular]';
      cache.add(value);
    }
    return value;
  }, 2);
};

const Reports = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentProject, loading: projectLoading } = useProject();
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedError, setSelectedError] = useState(null);

  useEffect(() => {
    if (!currentProject || projectLoading) return;

    const fetchErrors = async () => {
      try {
        setLoading(true);
        const params = {
          projectKey: currentProject.apiKey || 'dev-project-key',
          limit: 20,
          page,
          sortBy: 'lastSeen',
          order: 'desc'
        };

        if (statusFilter !== 'all') {
          params.status = statusFilter;
        }

        const response = await api.getErrors(params);
        setErrors(response.errors || []);
        setPagination(response.pagination);
      } catch (error) {
        console.error('Failed to fetch errors:', error);
        setErrors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchErrors();
  }, [currentProject, projectLoading, page, statusFilter]);

  const filteredErrors = errors.filter(error =>
    searchTerm === '' ||
    error.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    error.url?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    const now = new Date();
    const errorDate = new Date(date);
    const diffMs = now - errorDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return errorDate.toLocaleDateString() + ' ' + errorDate.toLocaleTimeString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return "bg-red-500/10 text-red-600 border-red-200/20";
      case 'Investigating': return "bg-blue-500/10 text-blue-600 border-blue-200/20";
      case 'Resolved': return "bg-green-500/10 text-green-600 border-green-200/20";
      case 'Ignored': return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const handleRowClick = async (error) => {
    if (error && (error.nativeEvent || error.target)) {
       console.warn("Invalid error object passed to handleRowClick", error);
       return;
    }
    setSelectedError(error); // Show immediate feedback with partial data
    try {
      const fullError = await api.getErrorById(error._id || error.id);
      setSelectedError(fullError);
    } catch (err) {
      console.error("Failed to fetch full error details", err);
    }
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      {/* ... header ... */}
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 px-8 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <SidebarTrigger className="hover:bg-accent rounded-xl transition-colors" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">Reports</h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="rounded-full px-3 py-1 border-border bg-card text-muted-foreground font-bold text-[10px] uppercase tracking-widest shadow-sm">
              Live Feed
            </Badge>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme}
              className="rounded-full w-9 h-9 border border-border"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-8 max-w-[1600px] mx-auto overflow-hidden">
        {/* ... filters ... */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="relative flex-1 group">
             {/* ... search input ... */}
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              placeholder="Search by message or URL..."
              className="w-full pl-12 h-14 border border-input shadow-sm bg-card rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium text-foreground"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
             {/* ... select ... */}
            <SelectTrigger className="w-full md:w-64 h-14 border border-input shadow-sm bg-card rounded-2xl font-bold text-foreground px-6 focus:ring-2 focus:ring-primary/20">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="border border-border shadow-2xl rounded-2xl p-2 bg-card">
              <SelectItem value="all" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">All Errors</SelectItem>
              <SelectItem value="New" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">New</SelectItem>
              <SelectItem value="Investigating" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">Investigating</SelectItem>
              <SelectItem value="Resolved" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">Resolved</SelectItem>
              <SelectItem value="Ignored" className="rounded-xl font-bold text-xs uppercase tracking-widest px-4 py-3">Ignored</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="border-2 border-border shadow-sm bg-card rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200 fill-mode-both">
          {/* ... card header ... */}
          <CardHeader className="border-b-2 border-border p-6 px-8 flex flex-row items-center justify-between space-y-0 bg-muted/20">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-foreground">
              <AlertCircle className="h-4 w-4 text-primary" />
              Error List
              {pagination && (
                <div className="ml-4 px-2 py-0.5 bg-muted text-muted-foreground font-bold text-[10px] rounded-full border border-border">
                  {pagination.total} TOTAL
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 gap-4">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Loading errors...</p>
              </div>
            ) : filteredErrors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 bg-muted/10">
                <AlertCircle className="h-12 w-12 text-muted-foreground/20 mb-6" />
                <p className="font-bold uppercase tracking-widest text-sm text-muted-foreground/40 text-center">
                  No errors found
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredErrors.map((error) => (
                  <div
                    key={error._id || error.id}
                    onClick={() => handleRowClick(error)}
                    className="flex flex-col md:flex-row md:items-center justify-between p-6 px-8 hover:bg-muted/50 cursor-pointer transition-colors group border-b border-border/50 last:border-0 border-l-[6px] border-l-transparent hover:border-l-primary"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={cn(
                          "rounded-md px-2 py-0.5 font-bold text-[10px] uppercase tracking-wider border",
                          getStatusColor(error.status)
                        )}>
                          {error.status || 'New'}
                        </Badge>
                        <span className="text-[10px] font-mono text-muted-foreground">{error.type || 'Error'}</span>
                      </div>
                      <p className="font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">{error.message || 'Error'}</p>
                      <p className="text-xs text-muted-foreground mt-2 font-medium flex items-center gap-4 flex-wrap">
                        <span className="flex items-center gap-1.5" title="Endpoint">
                          <Globe className="w-3 h-3" />
                          {error.url ? (error.url.startsWith('http') ? new URL(error.url).pathname : error.url) : 'N/A'}
                        </span>
                        <span className="flex items-center gap-1.5" title="Environment">
                           <Laptop className="w-3 h-3" />
                           {error.device || error.browser?.name || 'Unknown'}
                        </span>
                        <span className="flex items-center gap-1.5" title="Last Seen">
                           <Clock className="w-3 h-3" />
                           {formatDate(error.lastSeen)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-6 shrink-0 mt-4 md:mt-0">
                      {error.occurrenceCount > 1 && (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full border border-border">
                          <Activity className="w-3 h-3 text-muted-foreground" />
                          <span className="font-mono text-xs font-bold text-muted-foreground">
                            {error.occurrenceCount}
                          </span>
                        </div>
                      )}
                      <Button variant="ghost" size="icon" className="group-hover:opacity-100 opacity-50 transition-opacity">
                         <Search className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {pagination && pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-6 py-6 border-t font-black border-border bg-muted/10">
                {/* Pagination Controls */}
                 <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-xl border-2 border-border hover:bg-muted font-bold px-6 h-10 transition-all disabled:opacity-30"
                >
                  Prev
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
                    {page} of {pagination.pages}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= pagination.pages}
                  className="rounded-xl border-2 border-border hover:bg-muted font-bold px-6 h-10 transition-all disabled:opacity-30"
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Sheet open={!!selectedError} onOpenChange={(open) => !open && setSelectedError(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl p-0 border-l border-border bg-background">
          {selectedError && (
            <div className="h-full flex flex-col bg-background">
              <SheetHeader className="p-6 border-b border-border bg-muted/20">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                     <Badge className={cn(
                        "rounded-md px-3 py-1 font-bold text-xs uppercase tracking-wider border",
                        getStatusColor(selectedError.status)
                      )}>
                        {selectedError.status || 'New'}
                      </Badge>
                      <div className="flex items-center gap-2">
                         <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest px-2 py-1 bg-background rounded border border-border">
                           ID: {selectedError._id || selectedError.id}
                         </span>
                      </div>
                  </div>
                  <SheetTitle className="text-xl font-bold leading-tight select-text text-foreground">{selectedError.message}</SheetTitle>
                  <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
                     <span className="flex items-center gap-1.5">
                       <Clock className="w-3.5 h-3.5" />
                       Last seen {formatDate(selectedError.lastSeen)}
                     </span>
                     <span className="flex items-center gap-1.5">
                       <Bug className="w-3.5 h-3.5" />
                       {selectedError.occurrenceCount} occurrences
                     </span>
                  </div>
                </div>
              </SheetHeader>
              
              <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
                <div className="px-6 border-b border-border bg-background">
                  <TabsList className="h-12 w-full justify-start bg-transparent p-0 gap-6">
                    <TabsTrigger value="overview" className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Overview</TabsTrigger>
                    <TabsTrigger value="stacktrace" className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Stack Trace</TabsTrigger>
                    <TabsTrigger value="metadata" className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Metadata</TabsTrigger>
                    <TabsTrigger value="json" className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Raw JSON</TabsTrigger>
                  </TabsList>
                </div>

                <ScrollArea className="flex-1 bg-muted/5">
                  <div className="p-6">
                    <TabsContent value="overview" className="space-y-8 mt-0">
                      {/* Quick Summary Cards */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-background border border-border shadow-sm">
                           <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                              <Globe className="w-3.5 h-3.5" /> Request
                           </div>
                           <div className="space-y-1">
                              <div className="font-mono text-xs font-bold text-primary bg-primary/10 w-fit px-2 py-0.5 rounded mb-1">{selectedError.method || 'GET'}</div>
                              <div className="font-mono text-xs break-all text-foreground/80">{selectedError.url || 'No URL captured'}</div>
                           </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-background border border-border shadow-sm">
                           <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                              <Laptop className="w-3.5 h-3.5" /> Environment
                           </div>
                           <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-muted-foreground">Browser:</span>
                                <span className="font-medium text-foreground">{selectedError.browser?.name || 'Unknown'} <span className="opacity-50">{selectedError.browser?.version}</span></span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-muted-foreground">OS:</span>
                                <span className="font-medium text-foreground">{selectedError.os?.name || 'Unknown'}</span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-muted-foreground">Device:</span>
                                <span className="font-medium text-foreground">{selectedError.device || 'Unknown'}</span>
                              </div>
                           </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Fingerprint */}
                       <div className="space-y-4">
                         <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground">
                          <Fingerprint className="w-4 h-4" />
                          User Fingerprint
                        </div>
                        <div className="bg-background rounded-2xl border border-border divide-y divide-border shadow-sm">
                           <div className="p-4 flex justify-between items-center hover:bg-muted/30 transition-colors">
                              <span className="text-xs font-bold text-muted-foreground">User ID</span>
                              <span className="text-xs font-mono bg-muted px-2 py-1 rounded">{selectedError.userId || selectedError.metadata?.userId || 'Anonymous'}</span>
                           </div>
                           <div className="p-4 flex justify-between items-center hover:bg-muted/30 transition-colors">
                              <span className="text-xs font-bold text-muted-foreground">IP Address</span>
                              <span className="text-xs font-mono bg-muted px-2 py-1 rounded">{selectedError.ip || selectedError.metadata?.ip || 'Hidden'}</span>
                           </div> 
                           <div className="p-4 flex justify-between items-center hover:bg-muted/30 transition-colors">
                              <span className="text-xs font-bold text-muted-foreground">Session ID</span>
                              <span className="text-xs font-mono text-foreground/70">{selectedError.sessionId || selectedError.metadata?.sessionId || 'N/A'}</span>
                           </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="stacktrace" className="mt-0">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground">
                            <Bug className="w-4 h-4" />
                            Exception Stack
                          </div>
                          <Button variant="outline" size="sm" className="h-7 text-[10px] font-bold uppercase" onClick={() => {
                             navigator.clipboard.writeText(selectedError.stackTrace || selectedError.stack || '');
                             // Could add toast here
                          }}>Copy Stack</Button>
                        </div>
                        <div className="bg-slate-950 text-slate-300 p-0 rounded-2xl overflow-hidden border border-slate-800 shadow-xl font-mono text-xs">
                           {(selectedError.stackTrace || selectedError.stack || '').split('\n').map((line, i) => (
                             <div key={i} className={cn(
                               "px-4 py-2 border-b border-slate-800/50 flex hover:bg-slate-900 transition-colors whitespace-pre-wrap break-all", 
                               (line.trim().startsWith('at ') && !line.includes('node_modules')) ? "text-amber-300 bg-amber-950/10 font-bold" : "" // Highlight app code
                             )}>
                               <span className="opacity-30 mr-4 select-none w-6 text-right inline-block">{i+1}</span>
                               {line}
                             </div>
                           ))}
                           {!(selectedError.stackTrace || selectedError.stack) && (
                              <div className="p-8 text-center text-slate-600 italic">No stack trace available for this error.</div>
                           )}
                        </div>
                      </div>
                    </TabsContent>

                     <TabsContent value="metadata" className="mt-0">
                        <div className="space-y-4">
                           <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground">
                            <Tag className="w-4 h-4" />
                            Custom Metadata
                          </div>
                          {selectedError.metadata && Object.keys(selectedError.metadata).length > 0 ? (
                            <div className="grid grid-cols-1 gap-3">
                               {Object.entries(selectedError.metadata).map(([key, value]) => (
                                  <div key={key} className="flex flex-col bg-background border border-border rounded-xl p-3 shadow-sm">
                                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{key}</span>
                                     <span className="text-sm font-mono text-foreground break-all">{typeof value === 'object' ? safeStringify(value) : String(value)}</span>
                                  </div>
                               ))}
                            </div>
                          ) : (
                             <div className="p-12 text-center border-2 border-dashed border-border rounded-3xl bg-muted/20">
                                <Tag className="w-8 h-8 text-muted-foreground/20 mx-auto mb-3" />
                                <p className="text-sm font-bold text-muted-foreground/50 uppercase tracking-widest">No metadata attached</p>
                             </div>
                          )}
                        </div>
                     </TabsContent>

                    <TabsContent value="json" className="mt-0">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground">
                            <Activity className="w-4 h-4" />
                            Raw Payload
                          </div>
                           <Button variant="outline" size="sm" className="h-7 text-[10px] font-bold uppercase" onClick={() => {
                             navigator.clipboard.writeText(safeStringify(selectedError));
                          }}>Copy JSON</Button>
                        </div>
                        <div className="bg-muted/30 p-4 rounded-xl border border-border overflow-x-auto shadow-inner">
                          <pre className="text-[10px] font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {safeStringify(selectedError)}
                          </pre>
                        </div>
                      </div>
                    </TabsContent>

                  </div>
                </ScrollArea>
                
                <div className="p-4 border-t border-border bg-background flex gap-4 sticky bottom-0 z-20">
                   <Button variant="outline" className="flex-1 font-bold border-2" onClick={() => setSelectedError(null)}>
                      Close
                   </Button>
                   <Button className="flex-1 font-bold bg-foreground text-background hover:opacity-90">
                      Mark Resolved
                   </Button>
                </div>
                </Tabs>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Reports;
// Re-export for HMR

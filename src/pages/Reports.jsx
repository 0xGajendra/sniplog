import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, AlertCircle } from "lucide-react";
import { useProject } from "@/hooks/use-project";
import api from "@/lib/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Reports = () => {
  const { currentProject, loading: projectLoading } = useProject();
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    if (!currentProject || projectLoading) {
      console.log('⏳ Reports: Waiting for project:', { currentProject, projectLoading });
      return;
    }

    const fetchErrors = async () => {
      console.log('🔄 Reports: Fetching errors for project:', currentProject.name);
      try {
        setLoading(true);
        const params = {
          projectKey: currentProject.apiKey || 'dev-project-key',
          limit: 20,
          page,
          sortBy: 'lastSeen',
          order: 'desc'
        };

        console.log('📋 Reports: API params:', params);

        if (statusFilter !== 'all') {
          params.status = statusFilter;
        }

        const response = await api.getErrors(params);
        console.log('✅ Reports: Errors loaded:', response.errors?.length || 0);
        setErrors(response.errors || []);
        setPagination(response.pagination);
      } catch (error) {
        console.error('❌ Reports: Failed to fetch errors:', error);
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
    const now = new Date();
    const errorDate = new Date(date);
    const diffMs = now - errorDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return errorDate.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b-2 border-foreground sticky top-0 bg-background/95 backdrop-blur z-10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="border-2 border-foreground rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-muted" />
            <h1 className="text-xl font-black uppercase tracking-tighter">Incident Reports</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-2 border-foreground font-black uppercase tracking-widest text-[10px]">
              Archive Active
            </Badge>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            <Input
              placeholder="Filter by message or endpoint..."
              className="pl-10 h-12 border-2 border-foreground rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus-visible:ring-0 focus-visible:translate-x-1 focus-visible:translate-y-1 focus-visible:shadow-none transition-all font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-56 h-12 border-2 border-foreground rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] font-bold uppercase tracking-widest text-[10px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-2 border-foreground rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <SelectItem value="all" className="uppercase font-bold text-[10px]">All Protocols</SelectItem>
              <SelectItem value="New" className="uppercase font-bold text-[10px]">New Detection</SelectItem>
              <SelectItem value="Investigating" className="uppercase font-bold text-[10px]">Active Investigation</SelectItem>
              <SelectItem value="Resolved" className="uppercase font-bold text-[10px]">Resolved Cases</SelectItem>
              <SelectItem value="Ignored" className="uppercase font-bold text-[10px]">Suppressed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="rounded-none border-t-0 p-0">
          <CardHeader className="border-2 border-foreground bg-muted/50 p-6 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Incident Log
              {pagination && (
                <Badge variant="outline" className="border-2 border-foreground bg-background font-black ml-2">
                  {pagination.total} ENTRIES
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-foreground border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">Scanning Logs...</p>
              </div>
            ) : filteredErrors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="font-black uppercase tracking-widest text-sm text-muted-foreground">
                  {errors.length === 0 ? 'No signal detected' : 'No matches in current subspace'}
                </p>
              </div>
            ) : (
              <div className="divide-y-2 divide-foreground">
                {filteredErrors.map((error) => (
                  <div
                    key={error._id || error.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-6 hover:bg-muted/50 cursor-pointer transition-colors border-x-2 border-foreground group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{error.message || 'Unknown Error'}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {error.url ? (error.url.startsWith('http') ? new URL(error.url).pathname : error.url) : 'Unknown'} •{' '}
                        {error.device || error.browser?.name || 'Unknown browser'} •{' '}
                        {formatDate(error.lastSeen)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <Badge variant={getStatusColor(error.status)}>
                        {error.status || 'New'}
                      </Badge>
                      {error.occurrenceCount > 1 && (
                        <span className="text-xs text-muted-foreground">
                          x{error.occurrenceCount}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pagination && pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {pagination.pages}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= pagination.pages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reports;

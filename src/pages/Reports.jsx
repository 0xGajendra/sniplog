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
      <header className="border-b border-border sticky top-0 bg-background z-10">
        <div className="flex items-center h-14 px-6">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold ml-4">Error Reports</h1>
        </div>
      </header>

      <div className="p-6">
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search errors..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="Investigating">Investigating</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
              <SelectItem value="Ignored">Ignored</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              All Reports
              {pagination && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({pagination.total} total)
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading errors...
              </div>
            ) : filteredErrors.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {errors.length === 0 ? 'No errors found' : 'No matching errors'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredErrors.map((error) => (
                  <div
                    key={error._id || error.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer transition-colors"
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

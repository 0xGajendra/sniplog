import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Users, Clock, Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { ErrorChart } from '@/components/ErrorChart';
import { TeamMembers } from '@/components/TeamMembers';
import { InviteLink } from '@/components/InviteLink';
import { ErrorItem } from '@/components/ErrorItem';
import { Badge } from "@/components/ui/badge";
import { useProject } from "@/hooks/use-project";
import api from "@/lib/api";
import { Button } from '@/components/ui/button';

const Dashboard = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentProject, loading: projectLoading } = useProject();
  const [errors, setErrors] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentProject || projectLoading) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const projectKey = currentProject.apiKey;
        const [errorsResponse, statsResponse] = await Promise.all([
          api.getErrors({ projectKey, limit: 5, sortBy: 'lastSeen', order: 'desc' }),
          api.getErrorStats({ projectKey, days: 7 })
        ]);
        setErrors(errorsResponse.errors || []);
        setStats(statsResponse);
        if (statsResponse.chartData) {
          setChartData(statsResponse.chartData.map(item => ({
            date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            count: item.count
          })));
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentProject, projectLoading]);

  const statsDisplay = [
    { title: "Total Errors", value: stats.total || 0, icon: AlertCircle },
    { title: "New", value: stats.byStatus?.New || 0, icon: Users },
    { title: "Investigating", value: stats.byStatus?.Investigating || 0, icon: TrendingUp },
    { title: "Resolved", value: stats.byStatus?.Resolved || 0, icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <SidebarTrigger className="hover:bg-accent rounded-xl transition-colors" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="rounded-full px-3 py-1 border-primary/20 bg-primary/5 text-primary font-bold text-[10px] uppercase tracking-widest shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2 inline-block animate-pulse"></span>
              Live Status: Active
            </Badge>
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full w-9 h-9 border border-border">
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-8 max-w-[1600px] mx-auto overflow-hidden">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {statsDisplay.map((stat, i) => (
            <Card key={stat.title} className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden group hover:shadow-xl transition-all duration-200 animate-in fade-in slide-in-from-bottom-4 fill-mode-both" style={{ animationDelay: `${(i + 1) * 100}ms` }}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
                <div className="p-2 bg-muted rounded-xl group-hover:bg-primary/10 transition-colors">
                  <stat.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black tracking-tighter text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 delay-500 fill-mode-both">
          <CardHeader className="border-b border-border p-6 px-8">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              Error Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <ErrorChart data={chartData} />
          </CardContent>
        </Card>

        {/* Members and Invites */}
        <div className="grid gap-8 md:grid-cols-2 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-600 fill-mode-both">
          <InviteLink />
          <TeamMembers />
        </div>

        {/* Recent Errors */}
        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 delay-700 fill-mode-both">
          <CardHeader className="border-b border-border p-6 px-8">
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-foreground">Recent Errors</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Syncing Data...</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {errors.length > 0 ? (
                  errors.map((error) => (
                    <div className="px-8 hover:bg-muted/50 transition-colors" key={error._id || error.id}>
                      <ErrorItem error={error} onStatusChange={() => {}} />
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 bg-muted/20 text-center">
                    <AlertCircle className="h-10 w-10 text-muted-foreground/30 mb-4 mx-auto" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">No errors detected</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Users, Clock } from "lucide-react";
import { ErrorChart } from '@/components/ErrorChart';
import { TeamMembers } from '@/components/TeamMembers';
import { InviteLink } from '@/components/InviteLink';
import { ErrorItem } from '@/components/ErrorItem';
import { Badge } from "@/components/ui/badge";
import { useProject } from "@/hooks/use-project";
import api from "@/lib/api";

const Dashboard = () => {
  const { currentProject, loading: projectLoading } = useProject();
  const [errors, setErrors] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    byStatus: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentProject || projectLoading) {
      console.log('⏳ Waiting for project:', { currentProject, projectLoading });
      return;
    }

    const fetchData = async () => {
      console.log('🔄 Fetching dashboard data for project:', currentProject.name);
      try {
        setLoading(true);
        const projectKey = currentProject.apiKey;

        // Fetch errors
        const errorsResponse = await api.getErrors({
          projectKey,
          limit: 5,
          sortBy: 'lastSeen',
          order: 'desc'
        });

        setErrors(errorsResponse.errors || []);

        // Fetch stats
        const statsResponse = await api.getErrorStats({
          projectKey,
          days: 7
        });

        setStats(statsResponse);
        
        // Format chart data
        if (statsResponse.chartData && statsResponse.chartData.length > 0) {
          const formattedChartData = statsResponse.chartData.map(item => ({
            date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            count: item.count
          }));
          setChartData(formattedChartData);
        } else {
          setChartData([]);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setErrors([]);
        setChartData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentProject, projectLoading]);

  const statsDisplay = [
    {
      title: "Total Errors",
      value: stats.total || 0,
      icon: AlertCircle,
    },
    {
      title: "New",
      value: stats.byStatus?.New || 0,
      icon: Users,
    },
    {
      title: "Investigating",
      value: stats.byStatus?.Investigating || 0,
      icon: TrendingUp,
    },
    {
      title: "Resolved",
      value: stats.byStatus?.Resolved || 0,
      icon: Clock,
    },
  ];

  const refreshErrors = async () => {
    if (!currentProject) return;
    
    try {
      const projectKey = currentProject.apiKey || 'dev-project-key';
      const errorsResponse = await api.getErrors({
        projectKey,
        limit: 5,
        sortBy: 'lastSeen',
        order: 'desc'
      });
      setErrors(errorsResponse.errors || []);
    } catch (error) {
      console.error('Failed to refresh errors:', error);
    }
  };

  return (
    <>
      <header className="border-b-2 border-foreground sticky top-0 bg-background/95 backdrop-blur z-10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="border-2 border-foreground rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-muted" />
            <h1 className="text-xl font-black uppercase tracking-tighter">System Overview</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-2 border-foreground font-black uppercase tracking-widest text-[10px]">
              Live Status: Active
            </Badge>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-8 bg-muted/30 min-h-screen">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {statsDisplay.map((stat) => (
            <Card key={stat.title} className="rounded-none">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black tracking-tighter">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="rounded-none overflow-hidden">
          <CardHeader className="border-b-2 border-foreground bg-muted/50">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Incident Velocity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ErrorChart data={chartData} />
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <InviteLink />
          <TeamMembers />
        </div>

        <Card className="rounded-none">
          <CardHeader className="border-b-2 border-foreground bg-muted/50">
            <CardTitle className="text-sm font-black uppercase tracking-widest">Recent Activity Log</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="w-8 h-8 border-4 border-foreground border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Synchronizing Data...
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {errors.length > 0 ? (
                  errors.map((error) => (
                    <ErrorItem
                      key={error._id || error.id}
                      error={error}
                      onStatusChange={refreshErrors}
                    />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted">
                    <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      No anomalies detected
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default Dashboard;

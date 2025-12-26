import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Users, Clock } from "lucide-react";
import { ErrorChart } from '@/components/ErrorChart';
import { TeamMembers } from '@/components/TeamMembers';
import { InviteLink } from '@/components/InviteLink';
import { ErrorItem } from '@/components/ErrorItem';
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
      change: "+12%",
      icon: AlertCircle,
      trend: "up",
    },
    {
      title: "New",
      value: stats.byStatus?.New || 0,
      change: "+5%",
      icon: Users,
      trend: "up",
    },
    {
      title: "Investigating",
      value: stats.byStatus?.Investigating || 0,
      change: "-8%",
      icon: TrendingUp,
      trend: "down",
    },
    {
      title: "Resolved",
      value: stats.byStatus?.Resolved || 0,
      change: "-15%",
      icon: Clock,
      trend: "down",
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
      <header className="border-b border-border sticky top-0 bg-background z-10">
        <div className="flex items-center h-14 px-6">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold ml-4">Dashboard</h1>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statsDisplay.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={`text-xs ${stat.trend === 'down' ? 'text-green-600' : 'text-muted-foreground'}`}>
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Error Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ErrorChart data={chartData} />
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <InviteLink />
          <TeamMembers />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Loading errors...
              </p>
            ) : (
              <div className="space-y-3">
                {errors.length > 0 ? (
                  errors.map((error) => (
                    <ErrorItem
                      key={error._id || error.id}
                      error={error}
                      onStatusChange={refreshErrors}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No errors reported yet
                  </p>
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

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ExternalLink, Save, Loader2, Check, Sun, Moon, Zap } from "lucide-react";
import { FaDiscord, FaSlack, FaEnvelope } from 'react-icons/fa';
import { useToast } from "@/hooks/use-toast";
import { useProject } from "@/hooks/use-project";
import { useTheme } from "@/contexts/ThemeContext";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";

const Integrations = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentProject, refreshProjects } = useProject();
  const { toast } = useToast();
  
  const [discordWebhook, setDiscordWebhook] = useState("");
  const [slackWebhook, setSlackWebhook] = useState("");
  const [emails, setEmails] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentProject) {
      setDiscordWebhook(currentProject.settings?.discordWebhook || "");
      setSlackWebhook(currentProject.settings?.slackWebhook || "");
      setEmails(currentProject.settings?.emails?.join(", ") || "");
      setNotificationsEnabled(currentProject.settings?.notificationsEnabled !== false);
    }
  }, [currentProject]);

  const handleSave = async () => {
    if (!currentProject) return;

    try {
      setSaving(true);
      await api.updateProject(currentProject._id || currentProject.id, {
        settings: {
          discordWebhook,
          slackWebhook,
          emails: emails.split(",").map(e => e.trim()).filter(e => e),
          notificationsEnabled
        }
      });
      
      await refreshProjects();
      
      toast({
        title: "Settings saved",
        description: "Your integration settings have been updated.",
      });
    } catch (error) {
      console.error("Failed to save integrations:", error);
      toast({
        title: "Error",
        description: "Failed to save integration settings.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestDiscord = async () => {
    if (!discordWebhook) return;
    
    toast({
      title: "Testing connection...",
      description: "Sending a test message to your Discord channel.",
    });

    try {
      const response = await fetch(discordWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: "🔗 **SnipLog Test**: Your Discord integration is properly configured!",
          embeds: [{
            title: "Success",
            description: "Notifications are now active for this project.",
            color: 5814783
          }]
        })
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Test message sent to Discord!",
        });
      } else {
        throw new Error("Discord API error");
      }
    } catch (err) {
      toast({
        title: "Test Failed",
        description: "Could not send message to Discord. check your webhook URL.",
        variant: "destructive",
      });
    }
  };

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground">Please select a project to manage integrations.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 px-8 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <SidebarTrigger className="hover:bg-accent rounded-xl transition-colors" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">Integrations</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme}
              className="rounded-full w-10 h-10 border border-border hover:bg-accent transition-all"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving}
              className="rounded-xl px-6 h-11 bg-primary text-primary-foreground hover:opacity-90 transition-all font-bold shadow-xl shadow-primary/10 border-none group"
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-12 max-w-[1600px] mx-auto overflow-hidden">
        {/* Webhooks Section */}
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100 fill-mode-both">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-primary rounded-full"></div>
            <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Webhooks</h2>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-200">
              <CardHeader className="border-b border-border flex flex-row items-center gap-4 p-8">
                <div className="w-12 h-12 bg-blue-100/50 rounded-2xl flex items-center justify-center">
                  <FaDiscord className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold text-foreground">Discord</CardTitle>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-primary/20 bg-primary/5 text-primary">Active</Badge>
                  </div>
                  <CardDescription className="text-xs font-medium text-muted-foreground mt-1">Get error notifications in Discord</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Webhook URL</Label>
                  <div className="flex gap-3">
                    <Input 
                      placeholder="https://discord.com/api/webhooks/..."
                      value={discordWebhook}
                      onChange={(e) => setDiscordWebhook(e.target.value)}
                      className="h-14 border-none bg-muted rounded-2xl px-6 font-medium focus-visible:ring-1 focus-visible:ring-primary transition-all font-mono text-xs"
                    />
                    <Button variant="outline" className="h-14 w-14 rounded-2xl border-border shrink-0 hover:bg-muted" onClick={handleTestDiscord}>
                      <Zap className="h-4 w-4 text-primary" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden opacity-60">
              <CardHeader className="border-b border-border flex flex-row items-center gap-4 p-8">
                <div className="w-12 h-12 bg-orange-100/50 rounded-2xl flex items-center justify-center">
                  <FaSlack className="h-6 w-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold text-foreground">Slack</CardTitle>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-border text-muted-foreground">Coming Soon</Badge>
                  </div>
                  <CardDescription className="text-xs font-medium text-muted-foreground mt-1">Connect your Slack workspace</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Webhook URL</Label>
                  <Input 
                    placeholder="Coming soon..."
                    disabled
                    className="h-14 border-none bg-muted/50 rounded-2xl px-6 font-medium"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Email Section */}
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-300 fill-mode-both">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-foreground/10 rounded-lg flex items-center justify-center text-foreground">
              <FaEnvelope className="w-4 h-4" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Email Notifications</h2>
          </div>

          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden">
            <CardHeader className="border-b border-border p-8">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-foreground">Email Alerts</CardTitle>
                  <CardDescription className="text-xs font-medium text-muted-foreground mt-1">Receive error reports directly in your inbox</CardDescription>
                </div>
                <div className="flex items-center gap-4 bg-muted p-3 rounded-2xl border border-border px-6">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground cursor-pointer">Enable Emails</Label>
                  <Switch 
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-3 max-w-xl">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Recipient Emails (comma separated)</Label>
                <Input 
                  placeholder="dev@example.com, ops@example.com"
                  value={emails}
                  onChange={(e) => setEmails(e.target.value)}
                  className="h-14 border-none bg-muted rounded-2xl px-6 font-medium focus-visible:ring-1 focus-visible:ring-primary transition-all"
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Documentation Link */}
        <div className="pt-10 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-500 fill-mode-both">
          <Card className="border-none bg-primary text-primary-foreground rounded-3xl p-10 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform duration-300">
              <ExternalLink className="w-32 h-32" />
            </div>
            <CardContent className="p-0 relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tight mb-4">Need help?</h3>
              <p className="opacity-80 font-medium mb-8 max-w-md">
                Check our documentation to learn how to integrate SnipLog with your favorite tools and platforms.
              </p>
              <Button asChild variant="outline" className="bg-transparent rounded-xl border-primary-foreground/20 text-primary-foreground hover:text-primary hover:bg-primary-foreground font-bold px-8 h-12 transition-all">
                <Link to="/docs">
                  View Documentation <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="mt-6 flex flex-col gap-2">
                <p className="text-sm opacity-80 font-medium">Popular Articles:</p>
                <div className="flex gap-4 text-sm font-bold underline decoration-primary-foreground/30 hover:decoration-primary-foreground underline-offset-4">
                  <Link to="/docs#discord" className="hover:opacity-80 transition-opacity">How to setup Discord Webhooks</Link>
                  <Link to="/docs#installation" className="hover:opacity-80 transition-opacity">Installation Guide</Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Integrations;

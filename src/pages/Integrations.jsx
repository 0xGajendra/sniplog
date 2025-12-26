import { useState, useEffect } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MessageSquare, Slack, ExternalLink, Save, Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useProject } from "@/hooks/use-project";
import api from "@/lib/api";

const Integrations = () => {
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
    <div className="min-h-screen bg-background pb-10">
      <header className="border-b border-border sticky top-0 bg-background z-10">
        <div className="flex items-center h-14 px-6 justify-between">
          <div className="flex items-center">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold ml-4">Integrations</h1>
          </div>
          <Button 
            size="sm" 
            onClick={handleSave} 
            disabled={saving}
            className="hidden md:flex"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </header>

      <div className="p-6 max-w-4xl mx-auto space-y-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">External Alerting</h2>
              <p className="text-muted-foreground">Receive real-time crash reports in your team's communication tools.</p>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="notifications-toggle" className="text-sm">Global Alerts</Label>
              <Switch 
                id="notifications-toggle" 
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>
          </div>

          <div className="grid gap-6">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#5865F2]/10 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#5865F2] p-2 rounded-lg shadow-lg shadow-[#5865F2]/20">
                      <MessageSquare className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>Discord</CardTitle>
                      <CardDescription>Send error reports to a Discord channel</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="discord-webhook">Webhook URL</Label>
                    <div className="flex gap-2">
                      <Input
                        id="discord-webhook"
                        placeholder="https://discord.com/api/webhooks/..."
                        value={discordWebhook}
                        onChange={(e) => setDiscordWebhook(e.target.value)}
                        className="font-mono text-sm"
                      />
                      <Button variant="outline" size="icon" onClick={() => window.open('https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks', '_blank')}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Paste your Discord Webhook URL here. You can create one in Channel Settings -&gt; Integrations.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 border-t border-border/50 py-3 px-6 flex justify-between gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-xs h-8"
                  onClick={handleTestDiscord}
                  disabled={!discordWebhook}
                >
                  Send Test Message
                </Button>
                {discordWebhook && discordWebhook.startsWith('http') && (
                  <span className="flex items-center text-[10px] text-green-500 font-medium whitespace-nowrap">
                    <Check className="h-3 w-3 mr-1" />
                    Validated
                  </span>
                )}
              </CardFooter>
            </Card>

            <Card className="border-border/50 opacity-70 grayscale">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#4A154B] p-2 rounded-lg">
                      <Slack className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>Slack</CardTitle>
                      <CardDescription>Get notifications in your Slack workspace</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs bg-muted">Coming Soon</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="slack-webhook" className="text-muted-foreground">Webhook URL</Label>
                    <Input
                      id="slack-webhook"
                      placeholder="https://hooks.slack.com/services/..."
                      disabled
                      className="bg-muted/50"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary p-2 rounded-lg shadow-lg shadow-primary/20">
                      <ExternalLink className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>Email Notifications</CardTitle>
                      <CardDescription>Receive error alerts via email</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-recipients">Recipient Emails</Label>
                    <Input
                      id="email-recipients"
                      placeholder="dev@example.com, alerts@example.com"
                      value={emails}
                      onChange={(e) => setEmails(e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Separate multiple email addresses with commas.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <div className="md:hidden flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save All Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

// Simple Badge component since it might not be available
const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-primary text-primary-foreground",
    outline: "border border-border text-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  };
  
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Integrations;

import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProject } from "@/hooks/use-project";
import { useToast } from "@/hooks/use-toast";
import { Copy, Check, Loader2, Eye, EyeOff, Sun, Moon, Trash2 } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentProject, loading: projectLoading, refreshProjects } = useProject();
  const { toast } = useToast();
  
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  
  // Invitation states
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('viewer');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    if (currentProject) {
      setProjectName(currentProject.name || '');
      setDescription(currentProject.description || '');
      setApiKey(currentProject.apiKey || '');
    }
  }, [currentProject]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Value copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!currentProject) return;

    try {
      setSaving(true);
      await api.updateProject(currentProject._id || currentProject.id, {
        name: projectName,
        description
      });

      toast({
        title: "Success!",
        description: "Project settings updated successfully",
      });
      refreshProjects();
    } catch (error) {
      console.error('Failed to update project:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update project settings",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;

    try {
      setInviting(true);
      await api.addTeamMember(currentProject._id || currentProject.id, {
        email: inviteEmail,
        role: inviteRole
      });

      toast({
        title: "Success!",
        description: `${inviteEmail} has been added to the project`,
      });
      
      setInviteEmail('');
      refreshProjects();
    } catch (error) {
      console.error('Failed to invite member:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add team member",
        variant: "destructive",
      });
    } finally {
      setInviting(false);
    }
  };

  if (projectLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
           <Loader2 className="h-8 w-8 animate-spin text-primary" />
           <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Loading Settings...</p>
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 px-8">
          <div className="flex items-center">
            <SidebarTrigger className="hover:bg-accent rounded-xl transition-colors" />
            <h1 className="text-xl font-bold tracking-tight text-foreground ml-6">Project Settings</h1>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <Badge variant="outline" className="opacity-50">No Project Selected</Badge>
          <p className="text-muted-foreground font-medium">Select a project to view settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <SidebarTrigger className="hover:bg-accent rounded-xl transition-colors" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">Project Settings</h1>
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
              className="rounded-full px-6 h-10 bg-primary text-primary-foreground hover:opacity-90 transition-all font-bold shadow-lg shadow-primary/10 border-none group"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
              Save Changes
            </Button>
          </div>
        </div>
      </header>

      <div className="p-8 space-y-12 max-w-[1200px] mx-auto pb-24 overflow-hidden">
        {/* Project Keys Section */}
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-primary rounded-full"></div>
            <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Project Keys</h2>
          </div>

          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-[2rem] overflow-hidden">
            <CardHeader className="border-b border-border p-8">
              <CardTitle className="text-lg font-bold text-foreground">Project Credentials</CardTitle>
              <CardDescription className="text-xs font-medium text-muted-foreground mt-1">Use these keys to integrate SnipLog into your app</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Project ID</Label>
                  <div className="relative group">
                    <Input 
                      value={currentProject._id || currentProject.id} 
                      readOnly 
                      className="h-14 border-none bg-muted/50 rounded-2xl px-6 font-mono text-xs pr-12 focus-visible:ring-1 focus-visible:ring-primary/20 transition-all"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-10 w-10 rounded-xl hover:bg-background transition-colors"
                      onClick={() => handleCopy(currentProject._id || currentProject.id)} 
                    >
                      {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">API Key</Label>
                  <div className="relative group">
                    <Input 
                      value={apiKey} 
                      readOnly 
                      type={showApiKey ? "text" : "password"}
                      className="h-14 border-none bg-muted/50 rounded-2xl px-6 font-mono text-xs pr-24 focus-visible:ring-1 focus-visible:ring-primary/20 transition-all"
                    />
                    <div className="absolute right-2 top-2 flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-xl hover:bg-background transition-colors"
                        onClick={() => setShowApiKey(!showApiKey)}
                      >
                        {showApiKey ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-xl hover:bg-background transition-colors"
                        onClick={() => handleCopy(apiKey)}
                      >
                        {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border mt-8 grid gap-8 md:grid-cols-2">
                 <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Project Name</Label>
                    <Input 
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="h-14 border-none bg-muted/50 rounded-2xl px-6 font-bold text-foreground focus-visible:ring-1 focus-visible:ring-primary transition-all"
                      placeholder="My Awesome Project"
                    />
                 </div>
                 <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Description</Label>
                    <Input 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="h-14 border-none bg-muted/50 rounded-2xl px-6 font-medium text-foreground focus-visible:ring-1 focus-visible:ring-primary transition-all"
                      placeholder="Small description of the project"
                    />
                 </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Team Section */}
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100 fill-mode-both">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-foreground rounded-full"></div>
            <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Team Members</h2>
          </div>

          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-[2rem] overflow-hidden">
            <CardHeader className="border-b border-border p-8">
              <CardTitle className="text-lg font-bold text-foreground">Project Team</CardTitle>
              <CardDescription className="text-xs font-medium text-muted-foreground mt-1">Manage who has access to this project</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="flex flex-col md:flex-row gap-4">
                <Input 
                  placeholder="email@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="h-12 border-none bg-muted/50 rounded-xl px-4 font-medium focus-visible:ring-1 focus-visible:ring-primary transition-all flex-1"
                />
                <select 
                  className="h-12 px-4 rounded-xl border border-transparent bg-muted/50 text-sm font-bold focus:ring-1 focus:ring-primary outline-none transition-all cursor-pointer"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="viewer">VIEWER</option>
                  <option value="dev">DEVELOPER</option>
                  <option value="owner">OWNER</option>
                </select>
                <Button 
                  onClick={handleInvite}
                  disabled={inviting || !inviteEmail}
                  className="h-12 px-8 bg-foreground text-background rounded-xl font-bold hover:opacity-90 transition-all border-none"
                >
                  {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Invite"}
                </Button>
              </div>

              <div className="grid gap-4 mt-8">
                {currentProject.teamMembers?.map((member, index) => (
                  <div key={member.user?._id || member.user?.id || index} className="flex items-center justify-between p-4 bg-muted/20 border border-border/50 rounded-2xl group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-card rounded-xl border border-border flex items-center justify-center font-bold text-muted-foreground group-hover:text-primary transition-colors">
                        {(member.user?.name || member.user?.email || '?').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground">{member.user?.name || 'User'}</p>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">{member.user?.email}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="rounded-full px-3 py-1 border-border bg-card text-muted-foreground font-bold text-[10px] uppercase tracking-widest">
                      {member.role}
                    </Badge>
                  </div>
                ))}
                {(!currentProject.teamMembers || currentProject.teamMembers.length === 0) && (
                   <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-border/50 rounded-3xl">
                     <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/30">No members yet</p>
                   </div>
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Delete Project Section */}
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200 fill-mode-both">
          <Card className="border-none shadow-xl shadow-destructive/5 bg-destructive/5 rounded-[2rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-destructive/10">
              <CardTitle className="text-lg font-bold text-destructive">Delete Project</CardTitle>
              <CardDescription className="text-xs font-medium text-destructive/60 mt-1">This action cannot be undone. All data will be lost.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h4 className="font-bold text-destructive">Delete this project</h4>
                <p className="text-sm text-destructive/60 font-medium mt-1">Remove this project and all its associated error logs.</p>
              </div>
              <Button 
                variant="destructive" 
                className="h-12 px-8 rounded-xl font-bold bg-destructive text-destructive-foreground hover:opacity-90 transition-all shadow-lg shadow-destructive/10 border-none flex items-center gap-2"
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
                    api.deleteProject(currentProject._id || currentProject.id)
                      .then(() => {
                        toast({ title: "Deleted", description: "Project deleted successfully" });
                        window.location.href = '/dashboard';
                      });
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
                Delete Project
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default Settings;

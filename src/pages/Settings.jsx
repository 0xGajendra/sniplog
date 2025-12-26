import { useState, useEffect } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProject } from "@/hooks/use-project";
import { useToast } from "@/hooks/use-toast";
import { Copy, Check } from "lucide-react";
import api from "@/lib/api";

const Settings = () => {
  const { currentProject, loading: projectLoading, refreshProjects } = useProject();
  const { toast } = useToast();
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // New member states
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

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "API key copied to clipboard",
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
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border sticky top-0 bg-background z-10">
          <div className="flex items-center h-14 px-6">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold ml-4">Settings</h1>
          </div>
        </header>
        <div className="p-6 max-w-2xl">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border sticky top-0 bg-background z-10">
          <div className="flex items-center h-14 px-6">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold ml-4">Settings</h1>
          </div>
        </header>
        <div className="p-6 max-w-2xl">
          <p className="text-muted-foreground">No project selected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border sticky top-0 bg-background z-10">
        <div className="flex items-center h-14 px-6">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold ml-4">Settings</h1>
        </div>
      </header>

      <div className="p-6 max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Project Settings</CardTitle>
            <CardDescription>Configure your project preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="My Web App"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Project description (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <div className="flex gap-2">
                <Input
                  id="api-key"
                  value={apiKey}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyApiKey}
                  title="Copy API key"
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Use this key in your SDK configuration
              </p>
            </div>

            <div className="pt-4">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Management</CardTitle>
            <CardDescription>Invite and manage project members</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Label>Invite New Member</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="user@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <select 
                  className="flex h-10 w-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="viewer">Viewer</option>
                  <option value="dev">Developer</option>
                  <option value="owner">Owner</option>
                </select>
                <Button onClick={handleInvite} disabled={inviting || !inviteEmail}>
                  Invite
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                The user must have already signed up for SnipLog to be added.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Current Members</Label>
              <div className="space-y-2">
                {currentProject.teamMembers?.map((member, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border border-border rounded-lg bg-slate-50/50 dark:bg-slate-900/50"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {member.user?.name || member.email || 'Unknown User'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {member.user?.email || member.email}
                      </span>
                    </div>
                    <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium capitalize">
                      {member.role}
                    </span>
                  </div>
                ))}
                {(!currentProject.teamMembers || currentProject.teamMembers.length === 0) && (
                   <p className="text-sm text-muted-foreground italic">No team members yet.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => {
              if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
                api.deleteProject(currentProject._id || currentProject.id)
                  .then(() => {
                    toast({ title: "Deleted", description: "Project deleted successfully" });
                    window.location.href = '/dashboard';
                  });
              }
            }}>
              Delete Project
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              This action cannot be undone. All data will be permanently deleted.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;

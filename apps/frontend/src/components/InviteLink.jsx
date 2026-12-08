import { useProject } from "@/hooks/use-project";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, Send, Loader2, Mail, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/lib/api';

export function InviteLink() {
  const { currentProject } = useProject();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [inviteUrl, setInviteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const sendInvite = async () => {
    if (!currentProject) {
      toast({
        title: 'Error',
        description: 'Please select a project first',
        variant: 'destructive'
      });
      return;
    }

    if (!email) {
      toast({
        title: 'Error',
        description: 'Please enter an email address',
        variant: 'destructive'
      });
      return;
    }

    try {
      setLoading(true);
      const projectId = currentProject._id || currentProject.id;
      const response = await api.createInvitation(projectId, { email, role });

      setInviteUrl(response.inviteUrl);
      setEmail('');

      toast({
        title: 'Invitation Sent!',
        description: `An invite has been sent to ${email}`,
      });
    } catch (error) {
      // Error toast is handled by api.js
      console.error('Failed to create invitation:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteUrl);
    toast({
      title: 'Copied!',
      description: 'Invite link copied to clipboard',
    });
  };

  return (
    <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden">
      <CardHeader className="border-b border-border p-6 px-8">
        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-foreground">
          <UserPlus className="h-4 w-4 text-primary" />
          Invite Team Members
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 px-8 space-y-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Email Address</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="pl-10"
                disabled={!currentProject || loading}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Role</Label>
          <Select value={role} onValueChange={setRole} disabled={!currentProject || loading}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="viewer">Viewer - Can view errors</SelectItem>
              <SelectItem value="dev">Developer - Can manage errors & settings</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={sendInvite}
          className="w-full"
          disabled={!currentProject || !email || loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}
          Send Invitation
        </Button>

        {inviteUrl && (
          <div className="space-y-2 pt-4 border-t border-border">
            <Label className="text-xs font-medium text-muted-foreground">Last Generated Link</Label>
            <div className="flex gap-2">
              <Input value={inviteUrl} readOnly className="text-xs" />
              <Button size="icon" variant="outline" onClick={copyToClipboard}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Share this link with your teammate. It expires in 7 days.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

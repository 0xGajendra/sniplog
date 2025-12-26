import { useProject } from "@/hooks/use-project";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function InviteLink() {
  const { currentProject } = useProject();
  const [inviteToken, setInviteToken] = useState('');
  const { toast } = useToast();

  const generateInvite = () => {
    if (!currentProject) {
      toast({
        title: 'Error',
        description: 'Please select a project first',
        variant: 'destructive'
      });
      return;
    }

    // Generate a dummy UUID token
    const token = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });

    setInviteToken(token);

    toast({
      title: 'Success',
      description: 'New invite link generated',
    });
  };

  useEffect(() => {
    if (currentProject) {
      // Simulate fetching existing invite token
      const existingToken = localStorage.getItem(`invite_${currentProject.id}`);
      if (existingToken) {
        setInviteToken(existingToken);
      }
    }
  }, [currentProject]);

  useEffect(() => {
    // Save token to localStorage when it changes
    if (inviteToken && currentProject) {
      localStorage.setItem(`invite_${currentProject.id}`, inviteToken);
    }
  }, [inviteToken, currentProject]);

  const copyToClipboard = () => {
    const inviteUrl = `${window.location.origin}/invite/${inviteToken}`;
    navigator.clipboard.writeText(inviteUrl);
    toast({
      title: 'Copied!',
      description: 'Invite link copied to clipboard',
    });
  };

  const inviteUrl = inviteToken ? `${window.location.origin}/invite/${inviteToken}` : '';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite Team Members</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input value={inviteUrl} readOnly placeholder="Generate an invite link" />
          {inviteUrl && (
            <Button size="icon" variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Button
          onClick={generateInvite}
          variant="outline"
          className="w-full"
          disabled={!currentProject}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Generate New Link
        </Button>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function InviteSection() {
  const [inviteLink, setInviteLink] = useState("");
  const { toast } = useToast();

  const generateInviteLink = () => {
    const token = crypto.randomUUID();
    const link = `${window.location.origin}/invite/${token}`;
    setInviteLink(link);
    toast({ title: "Invite link generated" });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    toast({ title: "Link copied to clipboard" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite Team Members</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button onClick={generateInviteLink} className="w-full">
          <Plus className="h-4 w-4 mr-2" /> Generate Invite Link
        </Button>
        {inviteLink && (
          <div className="flex gap-2">
            <Input value={inviteLink} readOnly />
            <Button variant="outline" size="icon" onClick={copyToClipboard}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

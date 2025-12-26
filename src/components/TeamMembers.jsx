import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useProject } from '@/hooks/use-project';
import { Users } from 'lucide-react';

export function TeamMembers() {
  const { currentProject } = useProject();

  // Get team members from the current project (includes owner in teamMembers array)
  const members = currentProject?.teamMembers || [];

  const getRoleLabel = (role) => {
    switch (role) {
      case 'owner': return 'Owner';
      case 'dev': return 'Developer';
      case 'viewer': return 'Viewer';
      default: return role;
    }
  };

  return (
    <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card rounded-3xl overflow-hidden">
      <CardHeader className="border-b border-border p-6 px-8">
        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-foreground">
          <Users className="h-4 w-4 text-primary" />
          Team Members ({members.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 px-8">
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No team members yet</p>
        ) : (
          <div className="space-y-4">
            {members.map((member, index) => {
              const user = member.user || member;
              const id = user._id || user.id || index;
              const name = user.name || 'Unknown';
              const email = user.email || '';
              const avatar = user.avatar;
              const role = member.role || 'viewer';
              const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || email.slice(0, 2).toUpperCase();

              return (
                <div key={id} className="flex items-center justify-between group hover:bg-muted/50 rounded-xl p-2 -mx-2 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 ring-2 ring-background">
                      {avatar && <AvatarImage src={avatar} alt={name} />}
                      <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground">{name}</p>
                      <p className="text-xs text-muted-foreground">{email}</p>
                    </div>
                  </div>
                  <Badge
                    variant={role === 'owner' ? 'default' : 'secondary'}
                    className="rounded-full px-3 py-0.5 text-[10px] uppercase tracking-widest font-bold"
                  >
                    {getRoleLabel(role)}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

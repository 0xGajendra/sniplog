import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useProject } from '@/hooks/use-project';

export function TeamMembers() {
  const { currentProject } = useProject();
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!currentProject) return;

    // Dummy member data
    setMembers([
      { id: '1', user_id: 'dev123', role: 'owner', email: 'alice@example.com' },
      { id: '2', user_id: 'dev124', role: 'developer', email: 'bob@example.com' },
      { id: '3', user_id: 'dev125', role: 'developer', email: 'charlie@example.com' },
    ]);
  }, [currentProject]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Members ({members.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {members.map((member) => (
            <div key={member.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {member.email?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{member.email}</p>
                  <p className="text-xs text-muted-foreground">{member.user_id}</p>
                </div>
              </div>
              <Badge variant={member.role === 'owner' ? 'default' : 'secondary'}>
                {member.role}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

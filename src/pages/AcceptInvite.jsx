import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle2, XCircle, Users, FolderOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

export default function AcceptInvite() {
    const { token } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [invitation, setInvitation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [accepting, setAccepting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchInvitation = async () => {
            try {
                setLoading(true);
                const data = await api.getInvitation(token);
                setInvitation(data);
            } catch (err) {
                setError(err.message || 'Invalid or expired invitation');
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchInvitation();
        }
    }, [token]);

    const handleAccept = async () => {
        if (!isAuthenticated) {
            // Store the invite token and redirect to login
            localStorage.setItem('pending_invite', token);
            navigate('/login');
            return;
        }

        try {
            setAccepting(true);
            const result = await api.acceptInvitation(token);
            setSuccess(true);

            // Redirect to dashboard after a short delay
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.message || 'Failed to accept invitation');
        } finally {
            setAccepting(false);
        }
    };

    // Check for pending invite after login
    useEffect(() => {
        const pendingInvite = localStorage.getItem('pending_invite');
        if (pendingInvite && isAuthenticated && pendingInvite === token) {
            localStorage.removeItem('pending_invite');
            handleAccept();
        }
    }, [isAuthenticated, token]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Card className="w-full max-w-md mx-4">
                    <CardContent className="pt-10 pb-10 flex flex-col items-center gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-muted-foreground">Loading invitation...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Card className="w-full max-w-md mx-4">
                    <CardContent className="pt-10 pb-10 flex flex-col items-center gap-4 text-center">
                        <div className="p-4 bg-destructive/10 rounded-full">
                            <XCircle className="h-10 w-10 text-destructive" />
                        </div>
                        <h2 className="text-xl font-bold">Invitation Error</h2>
                        <p className="text-muted-foreground">{error}</p>
                        <Button variant="outline" onClick={() => navigate('/')}>
                            Go Home
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Card className="w-full max-w-md mx-4">
                    <CardContent className="pt-10 pb-10 flex flex-col items-center gap-4 text-center">
                        <div className="p-4 bg-green-500/10 rounded-full">
                            <CheckCircle2 className="h-10 w-10 text-green-500" />
                        </div>
                        <h2 className="text-xl font-bold">Welcome to the Team!</h2>
                        <p className="text-muted-foreground">
                            You've successfully joined <strong>{invitation?.project?.name}</strong>
                        </p>
                        <p className="text-sm text-muted-foreground">Redirecting to dashboard...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto p-4 bg-primary/10 rounded-full w-fit mb-4">
                        <Users className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">You're Invited!</CardTitle>
                    <CardDescription>
                        {invitation?.invitedBy?.name || invitation?.invitedBy?.email} has invited you to join a project
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 bg-muted/50 rounded-xl space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-background rounded-lg">
                                <FolderOpen className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-semibold">{invitation?.project?.name}</p>
                                {invitation?.project?.description && (
                                    <p className="text-sm text-muted-foreground">{invitation.project.description}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                            <span className="text-sm text-muted-foreground">Your Role</span>
                            <Badge variant="secondary" className="capitalize">
                                {invitation?.role === 'dev' ? 'Developer' : 'Viewer'}
                            </Badge>
                        </div>
                    </div>

                    {!isAuthenticated && (
                        <p className="text-sm text-center text-muted-foreground">
                            You'll need to sign in with <strong>{invitation?.email}</strong> to accept this invitation.
                        </p>
                    )}

                    {isAuthenticated && user?.email?.toLowerCase() !== invitation?.email?.toLowerCase() && (
                        <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-center">
                            <p className="text-sm text-yellow-600">
                                You're signed in as <strong>{user?.email}</strong>, but this invitation is for <strong>{invitation?.email}</strong>
                            </p>
                        </div>
                    )}

                    <Button
                        onClick={handleAccept}
                        className="w-full"
                        size="lg"
                        disabled={accepting}
                    >
                        {accepting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Joining...
                            </>
                        ) : !isAuthenticated ? (
                            'Sign In to Accept'
                        ) : (
                            'Accept Invitation'
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

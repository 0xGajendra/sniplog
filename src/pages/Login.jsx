import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Bug, Zap, Shield } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithGoogle, isAuthenticated, error, loading } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await loginWithGoogle(credentialResponse.credential);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleGoogleError = () => {
    console.error('Google login failed');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="font-black uppercase tracking-widest text-[10px]">Verifying Protocol...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-[440px] space-y-8">
        {/* Branding */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-foreground rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
            <Bug className="w-8 h-8 text-background" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tighter uppercase">SnipLog</h1>
            <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
              Autonomous Crash Intelligence
            </p>
          </div>
        </div>

        {/* Login Container */}
        <div className="bg-card border-[3px] border-foreground p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] dark:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.1)]">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-tight">Identity Verification</h2>
              <p className="text-sm text-muted-foreground font-medium">
                Sign in to access your engineering console
              </p>
            </div>

            {error && (
              <Alert variant="destructive" className="border-2 rounded-none">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="font-bold uppercase text-[10px] tracking-wider">{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-center pt-2">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="filled_black"
                size="large"
                shape="rectangular"
                width="340px"
              />
            </div>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t-2 border-muted" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.2em]">
                <span className="bg-card px-4 text-muted-foreground">
                  Security Protocol
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center p-4 border-2 border-muted gap-2 text-center">
                <Zap className="h-5 w-5 text-foreground" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Instant Alerts</span>
              </div>
              <div className="flex flex-col items-center p-4 border-2 border-muted gap-2 text-center">
                <Shield className="h-5 w-5 text-foreground" />
                <span className="text-[10px] font-bold uppercase tracking-wider">ECC Encrypted</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center space-y-4">
          <p className="text-[10px] font-black uppercase tracking-[0.1em] text-muted-foreground">
            © 2025 SnipLog Operations. Restricted Access.
          </p>
          <div className="flex justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <a href="#" className="hover:text-foreground underline decoration-2 underline-offset-4">Privacy</a>
            <a href="#" className="hover:text-foreground underline decoration-2 underline-offset-4">Terms</a>
          </div>
        </div>
      </div>
    </div>
  );
}

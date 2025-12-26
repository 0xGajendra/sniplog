import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, ArrowRight } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';

export default function Login() {
  const navigate = useNavigate();
  const { loginWithGoogle, isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, loading, navigate]);

  const googleBtnRef = useRef(null);

  useEffect(() => {
    // Load Google Identity Services Script
    const script = document.createElement('script');
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (!window.google || !googleBtnRef.current) return;
      
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      if (!clientId) {
        console.warn("VITE_GOOGLE_CLIENT_ID is missing in env variables.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            await loginWithGoogle(response.credential);
          } catch (error) {
            console.error("Google Login Failed", error);
            window.alert("Google Login Failed: " + (error.message || "Unknown error"));
          }
        }
      });

      window.google.accounts.id.renderButton(
        googleBtnRef.current,
        { 
          theme: 'filled_black', 
          size: 'large', 
          width: '400',
          shape: 'pill'
        }
      );
    };

    return () => {
      if(script.parentNode) script.parentNode.removeChild(script);
    };
  }, [loginWithGoogle]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-muted-foreground animate-pulse uppercase tracking-widest text-center">Verifying Protocol Integrity...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 transition-colors duration-200 overflow-hidden">
      <div className="w-full max-w-[440px] space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-400">
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-foreground rounded-[2rem] flex items-center justify-center mb-10 shadow-2xl shadow-primary/20 rotate-3 hover:rotate-0 transition-transform duration-200">
            <Zap className="w-10 h-10 text-primary fill-current" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Welcome back.</h1>
          <p className="text-muted-foreground font-medium text-lg">Access your systems console.</p>
        </div>

        <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.05)] rounded-[3rem] bg-card p-10">
          <CardContent className="space-y-10 p-0">
            <div className="space-y-6">
              <div className="relative w-full h-16 group">
                {/* Custom Themed Button (Visual Layer) */}
                <div className="absolute inset-0 w-full h-full bg-foreground text-background rounded-[1.5rem] flex items-center justify-center gap-4 shadow-xl shadow-foreground/5 transition-transform group-hover:scale-[1.02] duration-300">
                   <div className="w-8 h-8 bg-background rounded-full flex items-center justify-center p-1.5">
                      <FcGoogle className="w-full h-full" />
                   </div>
                   <span className="font-bold text-lg">Sign in with Google</span>
                </div>

                {/* Google Iframe (Interaction Layer - Invisible) */}
                <div ref={googleBtnRef} className="absolute inset-0 z-10 opacity-0 w-full h-full overflow-hidden flex items-center justify-center" />
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border"></span>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-black text-muted-foreground/40">
                  <span className="bg-card px-6">Secure Access Layer</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button variant="outline" className="h-14 border-border text-muted-foreground font-bold rounded-2xl hover:bg-muted hover:text-foreground transition-all">
                  Enterprise SSO
                </Button>
              </div>
            </div>

            <p className="text-center text-[10px] text-muted-foreground/30 font-bold uppercase tracking-[0.2em] leading-relaxed">
              Biometric & OAuth 2.0 Security Protocols Active <br />
              Authorized Personnel Only
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Link to="/" className="text-xs font-bold text-muted-foreground/60 hover:text-foreground uppercase tracking-widest transition-colors flex items-center gap-3 group">
            <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" /> 
            Back to Base
          </Link>
        </div>
      </div>
    </div>
  );
}

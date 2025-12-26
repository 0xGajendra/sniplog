import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Terminal, MoveLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: Protocol breakdown at route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 transition-colors duration-200 overflow-hidden">
      <div className="text-center space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-400">
        <div className="relative inline-block">
          <div className="w-24 h-24 bg-muted rounded-[2rem] flex items-center justify-center mx-auto mb-4 group hover:rotate-12 transition-transform duration-200">
            <Terminal className="w-10 h-10 text-primary" />
          </div>
          <span className="absolute -top-2 -right-2 px-3 py-1 bg-destructive text-destructive-foreground text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg animate-bounce">
            ABORT
          </span>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-8xl font-black tracking-tighter text-foreground/10 select-none">404</h1>
          <h2 className="text-4xl font-black tracking-tight text-foreground">Route Segment Missing.</h2>
          <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto">
            The requested subspace <span className="text-primary font-mono text-sm px-2 py-1 bg-muted rounded-md">{location.pathname}</span> is currently offline or non-existent.
          </p>
        </div>

        <div className="pt-4">
          <Button asChild className="h-14 px-10 rounded-2xl bg-foreground text-background hover:opacity-90 transition-all font-bold shadow-xl shadow-foreground/5 group">
            <Link to="/" className="flex items-center gap-3">
              <MoveLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              RETURN TO BASE
            </Link>
          </Button>
        </div>

        <div className="pt-20 opacity-20">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">
            System Integrity Protocol: SnipLog-Cons-V1
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

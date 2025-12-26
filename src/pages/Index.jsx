import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Zap, 
  Shield, 
  Users, 
  ArrowRight, 
  CheckCircle2,
  Terminal
} from "lucide-react";

const Index = () => {
  const { isAuthenticated, loading } = useAuth();

  // If already logged in, send directly to dashboard
  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-foreground rounded flex items-center justify-center">
              <Zap className="w-5 h-5 text-background fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight">SnipLog</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#integration" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Integration</a>
            <Link to="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/login">
              <Button size="sm" className="rounded-full px-6">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-6 text-center">
          <div className="flex flex-col items-center max-w-4xl mx-auto">
            <Badge variant="outline" className="mb-8 py-1.5 px-4 text-xs font-semibold uppercase tracking-wider border-primary/20 bg-primary/5">
              Now in Private Beta
            </Badge>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.1]">
              DEBUGGING AT <br />
              <span className="text-primary italic">WARP SPEED.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl leading-relaxed font-medium">
              SnipLog captures every exception, stack trace, and user context. 
              The ultimate crash monitoring tool for modern engineering teams.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-24">
              <Link to="/login">
                <Button size="lg" className="h-14 px-10 text-lg rounded-full font-bold shadow-xl shadow-primary/10 hover:shadow-primary/20 transition-all active:scale-95">
                  Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-2 font-bold hover:bg-secondary transition-all">
                Read the Docs
              </Button>
            </div>

            {/* Mockup Preview - Solid Aesthetic */}
            <div className="relative w-full max-w-5xl group">
              <div className="absolute -inset-4 bg-foreground/5 rounded-[2.5rem] -rotate-1 scale-95 group-hover:rotate-0 transition-transform duration-700"></div>
              <div className="relative bg-card border-[3px] border-foreground rounded-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,0.1)]">
                <img 
                  src="/hero.png" 
                  alt="SnipLog Dashboard Preview" 
                  className="w-full h-auto brightness-95 group-hover:brightness-100 transition-all grayscale-[20%] group-hover:grayscale-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 border-y bg-secondary/20">
        <div className="container mx-auto px-6">
          <div className="mb-20">
            <h2 className="text-4xl font-black tracking-tight mb-4">ENGINEERED FOR TEAMS.</h2>
            <p className="text-lg text-muted-foreground max-w-md">The core features you need to maintain 99.9% uptime without the noise.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Zap className="w-6 h-6" />}
              title="Real-time Tracking"
              description="Instantly capture exceptions and crashes across your entire stack with sub-millisecond overhead."
            />
            <FeatureCard 
              icon={<Shield className="w-6 h-6" />}
              title="Secure by Default"
              description="Enterprise-grade encryption. Your log data and source code are never compromised."
            />
            <FeatureCard 
              icon={<Users className="w-6 h-6" />}
              title="Collaboration"
              description="Assign issues, leave comments, and sync resolution progress across your Discord or Slack."
            />
          </div>
        </div>
      </section>

      {/* Code Snippet - Solid Dark Aesthetic */}
      <section id="integration" className="py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="flex-1">
              <h2 className="text-5xl font-black tracking-tight mb-8 leading-tight">DROP-IN <br />SIMPLICITY.</h2>
              <ul className="space-y-6">
                {[
                  "Automatic stack trace capturing",
                  "Full request context & session data",
                  "Custom metadata & breadcrumbs support"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-lg font-semibold">
                    <div className="w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full max-w-xl">
              <div className="bg-foreground text-background rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Terminal className="w-32 h-32" />
                </div>
                <div className="flex gap-2 mb-8">
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                </div>
                <pre className="font-mono text-base leading-relaxed overflow-x-auto selection:bg-background selection:text-foreground">
{`// 1. Install SDK
npm install @sniplog/node

// 2. Initialize
const SnipLog = require('@sniplog/node');
SnipLog.init({
  projectKey: 'your_api_key'
});

// 3. Catch Everything
app.use(SnipLog.errorHandler());`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t bg-background">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 fill-current" />
              <span className="text-xl font-black tracking-tight">SnipLog</span>
            </div>
            <div className="flex items-center gap-10">
              <a href="#" className="font-bold hover:underline decoration-2">GitHub</a>
              <a href="#" className="font-bold hover:underline decoration-2">Twitter</a>
              <a href="#" className="font-bold hover:underline decoration-2">Discord</a>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-muted">
            <p className="text-sm font-medium text-muted-foreground">
              © 2025 SnipLog Inc. Built for engineers.
            </p>
            <div className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <Card className="border-[3px] border-foreground shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all duration-200 p-8 rounded-none bg-card">
    <CardContent className="p-0">
      <div className="w-14 h-14 bg-foreground text-background flex items-center justify-center mb-8">
        {icon}
      </div>
      <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{title}</h3>
      <p className="text-muted-foreground font-medium leading-relaxed">
        {description}
      </p>
    </CardContent>
  </Card>
);

export default Index;

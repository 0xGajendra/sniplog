import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  Zap, 
  Shield, 
  Users, 
  BarChart3, 
  ArrowRight, 
  CheckCircle2,
  Terminal
} from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground fill-current" />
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
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6 py-1 px-4 text-sm font-medium">
              Now in Private Beta
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
              Ship Faster with <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Zero Crash Blindness</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
              SnipLog captures every error, stack trace, and user session context 
              so your team can fix bugs before users even notice them.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-20">
              <Link to="/login">
                <Button size="lg" className="h-14 px-8 text-lg gap-2">
                  Get Started for Free <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg">
                View Documentation
              </Button>
            </div>

            {/* Mockup Preview */}
            <div className="relative w-full max-w-5xl">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25"></div>
              <div className="relative bg-card border rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src="/hero.png" 
                  alt="SnipLog Dashboard Preview" 
                  className="w-full h-auto opacity-90 hover:opacity-100 transition-opacity duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything you need to debug</h2>
            <p className="text-muted-foreground">Built for modern dev teams who care about reliability.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Zap className="w-6 h-6 text-blue-500" />}
              title="Real-time Tracking"
              description="Instantly capture exceptions and crashes across your entire stack with minimal overhead."
            />
            <FeatureCard 
              icon={<Shield className="w-6 h-6 text-indigo-500" />}
              title="Secure by Default"
              description="Enterprise-grade encryption for your log data. Your source code and logs stay private."
            />
            <FeatureCard 
              icon={<Users className="w-6 h-6 text-purple-500" />}
              title="Team Collaboration"
              description="Assign issues, leave comments, and track resolution progress with your entire team."
            />
          </div>
        </div>
      </section>

      {/* Code Snippet / Integration */}
      <section id="integration" className="py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="text-4xl font-bold mb-6">Integrate in seconds</h2>
              <p className="text-xl text-muted-foreground mb-8">
                Just drop our SDK into your project and let SnipLog handle the rest. 
                Compatible with Express, React, and Node.js.
              </p>
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span>Automatic stack trace capturing</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span>Request context & user session data</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span>Custom metadata support</span>
                </li>
              </ul>
            </div>
            <div className="flex-1 w-full max-w-xl">
              <div className="bg-slate-950 rounded-xl p-6 shadow-xl border border-white/10">
                <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-4">
                  <Terminal className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Installation</span>
                </div>
                <pre className="font-mono text-sm overflow-x-auto text-slate-200">
{`// 1. Install SDK
npm install @sniplog/node

// 2. Initialize
const SnipLog = require('@sniplog/node');
SnipLog.init({
  projectKey: 'your_project_key'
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
      <footer className="py-12 border-t">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 grayscale brightness-200">
            <Zap className="w-5 h-5 fill-current" />
            <span className="text-lg font-bold">SnipLog</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 SnipLog Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <Card className="border-none shadow-none bg-transparent hover:bg-card/50 transition-colors duration-300 p-6 rounded-2xl group">
    <CardContent className="p-0">
      <div className="w-12 h-12 rounded-xl bg-background border flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </CardContent>
  </Card>
);

export default Index;

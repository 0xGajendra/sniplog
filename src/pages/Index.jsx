import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Zap, Shield, Users, ArrowRight, CheckCircle2, Terminal, Sun, Moon } from "lucide-react";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const Index = () => {
  const { isAuthenticated, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  //git git
  // If already logged in, send directly to dashboard
  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const seo = {
    title: "SnipLog | Zero Crash Blindness",
    description: "The lightweight exception monitoring tool for teams who care about the details. Secure, private, and built for performance.",
    url: "https://sniplog.dev", // Replace with actual URL if known, or use window.location
    image: "/og-image.png"
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={seo.url} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:image" content={seo.image} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={seo.url} />
        <meta property="twitter:title" content={seo.title} />
        <meta property="twitter:description" content={seo.description} />
        <meta property="twitter:image" content={seo.image} />
      </Helmet>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b bg-background/70 backdrop-blur-xl">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight">SnipLog</span>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#integration" className="text-muted-foreground hover:text-foreground transition-colors">Integration</a>
              <Link to="/login" className="text-muted-foreground hover:text-foreground transition-colors">Log in</Link>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme}
              className="rounded-full w-9 h-9 border border-border"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
            <Link to="/login">
              <Button size="sm" className="rounded-full px-5 h-9 bg-primary text-primary-foreground hover:opacity-90 transition-all border-none shadow-none">
                Start Free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center max-w-4xl mx-auto text-center animate-in fade-in slide-in-from-bottom-8 duration-300">
            <Badge variant="outline" className="mb-6 rounded-full px-4 py-1 border-border bg-card text-muted-foreground font-medium text-[12px] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-primary mr-2 inline-block animate-pulse"></span>
              Secure & Private Exception Tracking
            </Badge>
            <h1 className="text-5xl md:text-[84px] font-black tracking-[0.05em] mb-8 leading-[0.95] text-foreground uppercase">
              Zero Crash <br />
              <span className={theme === 'light' ? 'text-foreground' : 'text-primary'}>Blindness.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl leading-relaxed font-medium">
              The lightweight exception monitoring tool for teams who care about 
              the details. Built with performance and privacy at its core.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-400 delay-300 fill-mode-both">
              <Link to="/login">
                <Button size="lg" className="h-14 px-10 text-lg rounded-full font-bold bg-primary text-primary-foreground hover:opacity-90 transition-all shadow-xl shadow-primary/10 border-none">
                  Get Started <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/docs">
                <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-border font-bold hover:bg-accent transition-all shadow-sm">
                  Documentation
                </Button>
              </Link>
            </div>

            {/* Sleek Mockup Preview */}
            <div className="relative w-full max-w-5xl group p-4 bg-accent/50 rounded-[2.5rem] border border-border shadow-inner transition-transform duration-300 hover:scale-[1.01]">
              <div className="relative bg-card rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                <img 
                   src={theme === 'light' ? "/hero-light.png" : "/hero-dark.png"}
                   alt="SnipLog Dashboard"
                   className="w-full h-auto object-cover transition-opacity duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Features Grid */}
      <section id="features" className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl font-black tracking-tight mb-4 text-foreground uppercase">Engineered Simplicity.</h2>
            <p className="text-lg text-muted-foreground font-medium">Capture everything that matters, filter out everything that doesn't.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            <FeatureCard 
              icon={<Zap className="w-5 h-5" />}
              title="Instant Catch"
              description="Automated exception capturing with zero configuration required for Express and Node.js environments."
              delay="delay-100"
            />
            <FeatureCard 
              icon={<Shield className="w-5 h-5" />}
              title="Secure Storage"
              description="End-to-end encryption for your logs. Your source code and stack traces are for your eyes only."
              delay="delay-200"
            />
            <FeatureCard 
              icon={<Users className="w-5 h-5" />}
              title="Team Sync"
              description="Collaborate in real-time. Assign issues to devs and sync progress automatically to Slack or Discord."
              delay="delay-300"
            />
          </div>
        </div>
      </section>

      {/* Minimal Integration Section */}
      <section id="integration" className="py-32">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-24">
            <div className="flex-1 animate-in fade-in slide-in-from-left-8 duration-400">
              <div className="bg-primary/10 text-primary w-fit px-4 py-1 rounded-full text-sm font-bold mb-6">
                Developer First
              </div>
              <h2 className="text-5xl font-black tracking-tight mb-8 leading-tight text-foreground uppercase">Integrate in <br />Seconds.</h2>
              <ul className="space-y-6">
                {[
                  "Native support for Node.js, React, and Vue",
                  "Rich context including request & user metadata",
                  "Custom breadcrumbs and environment tags"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-lg font-medium text-foreground/80">
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full max-w-2xl animate-in fade-in slide-in-from-right-8 duration-400">
              <div className="bg-[#111] text-gray-400 rounded-3xl p-10 shadow-3xl relative overflow-hidden ring-1 ring-white/10">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                  <Terminal className="w-48 h-48" />
                </div>
                <div className="flex gap-1.5 mb-10">
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-800" />
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-800" />
                </div>
                <div className="font-mono text-sm md:text-md leading-[1.8] overflow-x-auto text-primary/90 selection:bg-primary selection:text-black">
                  <SyntaxHighlighter 
                    language="javascript" 
                    style={vscDarkPlus}
                    customStyle={{ 
                      margin: 0, 
                      padding: 0, 
                      background: 'transparent',
                      fontSize: '0.9rem',
                      lineHeight: '1.9',
                      fontFamily: 'monospace'
                    }}
                    wrapLines={true}
                  >
{`// 1. Install
npm install sniplog

// 2. Setup
const SnipLog = require('sniplog');
const sniplog = new SnipLog({ 
  projectKey: '...' 
});

// 3. Monitor
app.use(sniplog.requestMiddleware());
// ... your routes ...
app.use(sniplog.errorMiddleware());`}
                  </SyntaxHighlighter>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sophisticated Footer */}
      <footer className="py-20 bg-background border-t border-border">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-16">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground fill-current" />
              </div>
              <span className="text-2xl font-black tracking-tight text-foreground">SnipLog</span>
            </div>
            <div className="flex items-center gap-10 text-sm font-bold text-muted-foreground uppercase tracking-widest">
              <a href="#" className="hover:text-foreground transition-colors">GitHub</a>
              <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
              <a href="#" className="hover:text-primary transition-colors">Discord</a>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-border">
            <p className="text-sm font-medium text-muted-foreground">
              © 2025 SnipLog Inc. Precision engineering for the web.
            </p>
            <div className="flex items-center gap-8 text-xs font-bold text-muted-foreground uppercase tracking-widest">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, delay }) => (
  <Card className={`border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-10 rounded-[2rem] bg-card group animate-in fade-in slide-in-from-bottom-4 ${delay} fill-mode-both`}>
    <CardContent className="p-0">
      <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mb-8 border border-border group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-300 text-muted-foreground">
        {icon}
      </div>
      <h3 className="text-xl font-black mb-4 uppercase tracking-tight text-foreground">{title}</h3>
      <p className="text-muted-foreground font-medium leading-relaxed text-sm">
        {description}
      </p>
    </CardContent>
  </Card>
);

export default Index;

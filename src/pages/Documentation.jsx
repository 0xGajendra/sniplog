import React, { useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Book, Code, Terminal, MessageSquare, Shield, Globe, Menu, X, ChevronRight, Copy, Check } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const CopyButton = ({ text }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="ghost" size="icon" className="absolute right-4 top-4 h-8 w-8 text-muted-foreground hover:text-foreground bg-background/50 hover:bg-background" onClick={handleCopy}>
      {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
};

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CodeBlock = ({ children, language = "javascript" }) => (
  <div className="relative group my-4 rounded-xl overflow-hidden border border-border bg-[#1e1e1e]">
    <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
      <CopyButton text={children} />
    </div>
    <div className="text-sm">
      <SyntaxHighlighter 
        language={language} 
        style={vscDarkPlus}
        customStyle={{ 
          margin: 0, 
          padding: '1.5rem', 
          background: 'transparent',
          fontSize: '0.9rem',
          lineHeight: '1.8',
          fontFamily: 'monospace'
        }}
        wrapLines={true}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  </div>
);

const DocSection = ({ id, title, children, icon: Icon }) => (
  <section id={id} className="mb-12 scroll-mt-24">
    <div className="flex items-center gap-3 mb-6 pb-2 border-b border-border">
      {Icon && <Icon className="w-6 h-6 text-primary" />}
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </section>
);

const Documentation = () => {
  const { theme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const seo = {
    title: "Documentation | SnipLog SDK",
    description: "Complete guide for integrating SnipLog SDK into your Node.js backend and browser frontend applications.",
    url: "https://sniplog.dev/docs",
    image: "/og-image.png"
  };

  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  const navItems = [
    { id: 'introduction', label: 'Introduction', icon: Zap },
    { id: 'installation', label: 'Installation', icon: Terminal },
    { id: 'usage', label: 'Backend Usage', icon: Code },
    { id: 'configuration', label: 'Configuration', icon: Book },
    { id: 'manual-capture', label: 'Manual Capture', icon: Shield },
    { id: 'middleware', label: 'Middleware', icon: Zap },
    { id: 'auto-capture', label: 'Auto-Capture', icon: Book },
    { id: 'frontend', label: 'Frontend / Browser', icon: Globe },
    { id: 'api-reference', label: 'API Reference', icon: Code },
    { id: 'discord', label: 'Discord Webhook', icon: MessageSquare },
    { id: 'example-app', label: 'Example App', icon: Terminal },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:image" content={seo.image} />
        <meta property="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-primary-foreground fill-current" />
                </div>
                <span className="text-xl font-bold tracking-tight">SnipLog Docs</span>
             </Link>
          </div>
          
          <div className="hidden md:flex items-center gap-4">
             <Link to="/">
                <Button variant="ghost" size="sm">Home</Button>
             </Link>
             <Link to="/login">
                <Button size="sm">Dashboard</Button>
             </Link>
          </div>

          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <div className="container mx-auto pt-16 flex">
        {/* Sidebar Navigation */}
        <aside className={`fixed inset-y-0 left-0 z-40 w-64 pt-20 pb-10 bg-background border-r transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 md:sticky md:top-16 md:h-[calc(100vh-4rem)] overflow-y-auto`}>
           <nav className="px-4 space-y-1">
             {navItems.map((item) => (
               <button
                 key={item.id}
                 onClick={() => scrollToSection(item.id)}
                 className="flex items-center w-full px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors text-left"
               >
                 <item.icon className="w-4 h-4 mr-3 opacity-70" />
                 {item.label}
               </button>
             ))}
           </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 md:px-12 py-10 max-w-5xl mx-auto w-full">
          
          <div className="mb-10 text-center md:text-left">
            <Badge variant="outline" className="mb-4">v1.0.0</Badge>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">SnipLog SDK Documentation</h1>
            <p className="text-xl text-muted-foreground">
              Enterprise-grade error tracking for Node.js backends and browser frontends.
            </p>
          </div>

          <DocSection id="introduction" title="Overview" icon={Zap}>
            <p className="leading-relaxed text-lg">
              SnipLog SDK is a lightweight yet powerful tool designed to eliminate crash blindness. 
              It provides real-time error tracking, detailed stack traces, and context-rich alerts for your Node.js and Express applications, as well as browser-based frontends.
            </p>
          </DocSection>

          <DocSection id="installation" title="Installation" icon={Terminal}>
            <p className="mb-4">Install the package via npm:</p>
            <CodeBlock language="bash">npm install sniplog</CodeBlock>
          </DocSection>

          <DocSection id="usage" title="Node.js / Express Usage" icon={Code}>
            <h3 className="text-xl font-bold mb-3">Basic Setup</h3>
            <p className="mb-4">Initialize SnipLog in your main application file (e.g., app.js or server.js).</p>
            <CodeBlock>{`const express = require('express');
const SnipLog = require('sniplog');

const app = express(); 

// Initialize SnipLog
const sniplog = new SnipLog({
  endpoint: 'http://localhost:3000/api/errors',
  projectKey: 'your-project-key',
  autoCaptureExceptions: true, // Auto-capture uncaught exceptions
  timeout: 5000
});

// Add request middleware (adds req.sniplog helper)
app.use(sniplog.requestMiddleware());

// Your routes here...

// Add error middleware - MUST be after all routes
app.use(sniplog.errorMiddleware());

app.listen(3000);`}</CodeBlock>
          </DocSection>

          <DocSection id="configuration" title="Configuration Options" icon={Book}>
            <p className="mb-4">Customize the SDK behavior with the following options:</p>
            <CodeBlock>{`const sniplog = new SnipLog({
  endpoint: 'http://localhost:3000/api/errors',  // SnipLog backend URL
  projectKey: 'your-api-key',                    // Project API key
  autoCaptureExceptions: true,                    // Auto-capture process errors (default: true)
  enabled: true,                                  // Enable/disable SDK (default: true)
  timeout: 5000,                                  // Request timeout in ms (default: 5000)
  discordWebhook: 'https://discord.com/api/webhooks/...'  // Optional: Discord webhook URL
});`}</CodeBlock>
          </DocSection>

          <DocSection id="manual-capture" title="Manual Error Capture" icon={Shield}>
            <p className="mb-4">You can manually capture caught errors to include additional context.</p>
            <CodeBlock>{`app.get('/api/data', async (req, res) => {
  try {
    const data = await fetchData();
    res.json(data);
  } catch (err) {
    // Capture error with context
    req.sniplog.captureError(err, {
      userId: req.user?.id,
      operation: 'fetch-data',
      endpoint: '/api/data'
    });
    
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});`}</CodeBlock>

            <h3 className="text-xl font-bold mt-8 mb-3">Capture Messages</h3>
            <p className="mb-4">Log non-error events or warnings.</p>
            <CodeBlock>{`app.post('/api/users', (req, res) => {
  req.sniplog.captureMessage('New user registration attempt', {
    level: 'info',
    email: req.body.email
  });
  
  // ... handle registration
});`}</CodeBlock>
          </DocSection>

          <DocSection id="middleware" title="Express Middleware Features" icon={Zap}>
             <div className="grid md:grid-cols-2 gap-6">
               <div className="border border-border p-6 rounded-xl bg-card">
                 <h4 className="font-bold text-lg mb-2">Request Middleware</h4>
                 <code className="text-sm bg-accent px-2 py-1 rounded">sniplog.requestMiddleware()</code>
                 <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc pl-4">
                   <li>Adds <code>req.sniplog.captureError()</code> helper</li>
                   <li>Adds <code>req.sniplog.captureMessage()</code> helper</li>
                   <li>Automatically captures request context (URL, IP, user-agent)</li>
                 </ul>
               </div>
               <div className="border border-border p-6 rounded-xl bg-card">
                 <h4 className="font-bold text-lg mb-2">Error Middleware</h4>
                 <code className="text-sm bg-accent px-2 py-1 rounded">sniplog.errorMiddleware()</code>
                 <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc pl-4">
                   <li>Captures all errors reaching Express handlers</li>
                   <li>Must be placed <strong>AFTER</strong> all routes</li>
                   <li>Includes full request context</li>
                 </ul>
               </div>
             </div>
          </DocSection>

          <DocSection id="auto-capture" title="Auto-Capture Features" icon={Book}>
            <p className="mb-4">When <code className="bg-accent px-1 rounded">autoCaptureExceptions: true</code> is set, the SDK automatically handles:</p>
            <ul className="list-disc pl-6 space-y-2 mb-6 text-muted-foreground">
              <li><code className="text-foreground">uncaughtException</code> events</li>
              <li><code className="text-foreground">unhandledRejection</code> events</li>
            </ul>
            <p className="mb-4">Each captured error provides detailed intel:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {['Error Message', 'Stack Trace', 'System Info', 'Process ID'].map(item => (
                 <div key={item} className="p-3 bg-accent/50 rounded-lg text-center font-medium text-sm border border-border">
                   {item}
                 </div>
               ))}
            </div>
          </DocSection>

          <DocSection id="frontend" title="Browser / Frontend" icon={Globe}>
            <p className="mb-4">For frontend integration, include the browser SDK:</p>
            <CodeBlock language="html">{`<script src="/path/to/sniplog/src/browser.js"></script>
<script>
  SnipLog.init({
    endpoint: 'http://localhost:3000/api/errors',
    projectKey: 'your-project-key'
  });
</script>`}</CodeBlock>
            <p className="mt-4 text-muted-foreground">Automatically captures: <code>window.onerror</code>, <code>unhandledrejection</code>, and optionally <code>console.error</code>.</p>
          </DocSection>

          <DocSection id="discord" title="Discord Webhook Integration" icon={MessageSquare}>
             <p className="mb-6">Get real-time alerts directly in your team's Discord server.</p>
             
             <div className="bg-accent/30 border border-border rounded-xl p-6 mb-6">
               <h4 className="font-bold mb-4">Setup Instructions</h4>
               <ol className="list-decimal pl-5 space-y-2 text-sm">
                 <li>Go to your Discord Server Settings &gt; Integrations &gt; Webhooks</li>
                 <li>Click "New Webhook", customize it, and copy the URL</li>
                 <li>Add it to your SnipLog config or environment variables</li>
               </ol>
             </div>

             <h4 className="font-bold mb-2">Configuration</h4>
            <CodeBlock>{`const sniplog = new SnipLog({
  // ...
  discordWebhook: 'https://discord.com/api/webhooks/1234567890/your-webhook-token'
});`}</CodeBlock>

             <p className="mt-4 text-sm text-muted-foreground">
               Alternatively, set <code>DISCORD_WEBHOOK_URL</code> in your backend <code>.env</code> file.
             </p>
          </DocSection>

          <DocSection id="api-reference" title="API Reference" icon={Code}>
             <div className="space-y-8">
               <div>
                  <h4 className="text-lg font-mono font-bold text-primary">new SnipLog(config)</h4>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">Creates a new instance.</p>
                  <ul className="text-sm space-y-1 pl-4 border-l-2 border-border ml-2">
                    <li><span className="font-semibold text-foreground">config.endpoint</span> (string): Backend URL</li>
                    <li><span className="font-semibold text-foreground">config.projectKey</span> (string): Project API Key</li>
                    <li><span className="font-semibold text-foreground">config.discordWebhook</span> (string): Optional Discord URL</li>
                  </ul>
               </div>
               <div>
                  <h4 className="text-lg font-mono font-bold text-primary">sniplog.captureError(error, metadata)</h4>
                  <p className="text-sm text-muted-foreground mt-1">Manually capture an error object with optional metadata.</p>
               </div>
               <div>
                  <h4 className="text-lg font-mono font-bold text-primary">sniplog.captureMessage(message, metadata)</h4>
                  <p className="text-sm text-muted-foreground mt-1">Capture a string message/event.</p>
               </div>
             </div>
          </DocSection>

          <DocSection id="example-app" title="Complete Example" icon={Terminal}>
            <p className="mb-6">A full Express.js application example including intentional errors for testing.</p>
            <CodeBlock>{`/**
 * Example Express app using SnipLog SDK
 */
const express = require('express');
const SnipLog = require('sniplog');

const app = express();
app.use(express.json());

// Initialize SnipLog
const sniplog = new SnipLog({
  endpoint: 'http://localhost:3001/api/errors',
  projectKey: 'your_project_key_here',
  autoCaptureExceptions: true,
  timeout: 5000,
});

app.use(sniplog.requestMiddleware());

// Routes
app.get('/', (req, res) => res.json({ message: 'SnipLog Example' }));

app.get('/test-error', (req, res) => {
  throw new Error('Intentional test error');
});

app.get('/manual', (req, res) => {
  try {
    const res = JSON.parse('invalid');
  } catch (err) {
    req.sniplog.captureError(err, { user: 'test-user' });
    res.status(500).json({ error: 'Failed' });
  }
});

// Error Middleware (Last)
app.use(sniplog.errorMiddleware());

app.listen(4000, () => console.log('Server running on 4000'));`}</CodeBlock>
          </DocSection>

          <footer className="mt-20 pt-10 border-t border-border text-center text-muted-foreground text-sm">
            <p className="mb-2">SnipLog SDK Documentation</p>
            <p>Made with ❤️ for developers.</p>
          </footer>

        </main>
      </div>
    </div>
  );
};

export default Documentation;

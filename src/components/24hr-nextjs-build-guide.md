# AI Fitness Coach App: 24-Hour Build Guide for Next.js Beginners

## Overview
This guide is designed to help you build an enterprise-grade AI Fitness Coach app in 24 hours using Next.js, Supabase with Prisma, Gemini AI, Tailwind CSS, and Shadcn UI. You have React experience, so focus on Next.js-specific patterns.

---

## Time Breakdown (24 Hours)

| Phase | Duration | Tasks |
|-------|----------|-------|
| Setup & Configuration | 2 hours | Initialize repo, install dependencies, environment setup |
| UI Foundation & Auth | 4 hours | Tailwind + Shadcn, user forms, NextAuth setup |
| Database & Data Layer | 3 hours | Prisma schema, Supabase connection, migrations |
| Core Features (Plan Generation) | 7 hours | Gemini API integration, form handling, plan display |
| Polish, Export & Deployment | 6 hours | Dark mode, PDF export, Vercel deploy, testing |
| Buffer/Fixes | 2 hours | Debugging, final adjustments |

---

## Phase 0: Prerequisites (Before You Start)

### Install Required Tools
```bash
# Node.js 18+ (verify with: node --version)
# Git (verify with: git --version)
# GitHub account (already have)
# Supabase account (free tier)
# Gemini API key from Google AI Studio (free)
# Vercel account (free tier)
```

### Get Your API Keys
1. **Gemini API Key**: Go to [Google AI Studio](https://makersuite.google.com/app/apikey), click "Get API Key", create key
2. **Supabase**: Create project at [supabase.com](https://supabase.com), get URL + service role key from project settings
3. **NextAuth Secret**: Generate with `openssl rand -base64 32`

---

## Phase 1: Project Setup & Configuration (2 Hours)

### Step 1.1: Initialize Next.js with the Boilerplate Script

Run the bash script provided earlier to set up your project:

```bash
# Navigate to your GitHub repo folder
cd your-ai-fitness-coach-repo

# Run the boilerplate setup script
# (Paste the entire bash script and run it)
```

Or manually:

```bash
npx create-next-app@latest . --typescript --eslint --src-dir --use-npm --tailwind

npm install @supabase/supabase-js @prisma/client next-auth @auth/supabase-adapter react-query @google/generative-ai
npm install -D prisma @typescript-eslint/eslint-plugin prettier prettier-plugin-tailwindcss

npx prisma init
```

### Step 1.2: Setup Environment Variables

Create `.env.local`:

```bash
# Database
DATABASE_URL=postgresql://[USER]:[PASSWORD]@[HOST]:5432/[DATABASE]?schema=public

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# NextAuth
NEXTAUTH_SECRET=your-generated-secret
NEXTAUTH_URL=http://localhost:3000

# Gemini API
GEMINI_API_KEY=your-gemini-api-key

# For Production (Vercel)
# Add same variables to Vercel dashboard under Project Settings > Environment Variables
```

### Step 1.3: Initialize Prisma Schema

Update `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String?
  image         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  fitnessProfile FitnessProfile?
  plans          Plan[]
}

model FitnessProfile {
  id              String  @id @default(cuid())
  userId          String  @unique
  age             Int?
  gender          String? // Male, Female, Other
  heightCm        Float?
  weightKg        Float?
  goal            String? // Weight Loss, Muscle Gain, Maintenance
  fitnessLevel    String? // Beginner, Intermediate, Advanced
  location        String? // Home, Gym, Outdoor
  dietaryPref     String? // Veg, Non-Veg, Vegan, Keto
  medicalHistory  String?
  stressLevel     String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user            User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Plan {
  id          String   @id @default(cuid())
  userId      String
  type        String   // "workout" or "diet"
  title       String?
  content     String   // JSON or markdown
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Step 1.4: Create Prisma Client Utility

Create `src/lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

### Step 1.5: Push Prisma Schema to Supabase

```bash
# First, set your DATABASE_URL in .env.local from Supabase connection string
npx prisma db push
```

### Step 1.6: Initialize Git & Commit

```bash
git add .
git commit -m "chore: project initialization with Next.js, Prisma, Supabase"
git push origin main
```

---

## Phase 2: UI Foundation & Authentication (4 Hours)

### Step 2.1: Setup Tailwind Dark Mode & Shadcn UI

Update `tailwind.config.ts`:

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
```

Install Shadcn UI:

```bash
npx shadcn-ui@latest init

# Select: TypeScript: Yes, Style: Default, Base color: Slate, CSS: Globals, CSS Variables: Yes
```

Add these Shadcn components:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add form
npx shadcn-ui@latest add input
npx shadcn-ui@latest add select
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add label
```

### Step 2.2: Setup Next.js App Layout

Create `src/app/layout.tsx`:

```typescript
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Fitness Coach',
  description: 'Get personalized workout and diet plans powered by AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

Create `src/components/theme-provider.tsx`:

```typescript
'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps } from 'next-themes/dist/types';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

Install next-themes:

```bash
npm install next-themes
```

### Step 2.3: Setup NextAuth with Supabase Adapter

Install auth dependency:

```bash
npm install @auth/supabase-adapter
```

Create `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from 'next-auth';
import EmailProvider from 'next-auth/providers/email';
import { SupabaseAdapter } from '@auth/supabase-adapter';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: SupabaseAdapter({
    url: process.env.SUPABASE_URL!,
    secret: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  }),
  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: process.env.EMAIL_SERVER_PORT,
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  callbacks: {
    async session({ session, user }) {
      return { ...session, user };
    },
  },
});

export const { GET, POST } = handlers;
```

### Step 2.4: Create Auth Pages

Create `src/app/auth/signin/page.tsx`:

```typescript
'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await signIn('email', { email, redirect: true, callbackUrl: '/dashboard' });
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">💪 AI Fitness Coach</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-4">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In with Email'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

Create `src/middleware.ts`:

```typescript
import { auth } from '@/app/api/auth/[...nextauth]/route';

export const middleware = auth((req) => {
  const isAuth = !!req.auth;
  const isAuthPage = req.nextUrl.pathname.startsWith('/auth');

  if (isAuthPage) {
    if (isAuth) {
      return Response.redirect(new URL('/dashboard', req.url));
    }
    return null;
  }

  if (!isAuth) {
    return Response.redirect(new URL('/auth/signin', req.url));
  }
});

export const config = {
  matcher: ['/((?!_next|api|public).*)'],
};
```

### Step 2.5: Create Home Page & Navigation

Create `src/app/page.tsx`:

```typescript
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <nav className="flex justify-between items-center p-6">
        <h1 className="text-2xl font-bold">💪 AI Fitness Coach</h1>
        <Link href="/auth/signin">
          <Button variant="outline">Get Started</Button>
        </Link>
      </nav>

      <main className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">
        <h2 className="text-5xl font-bold mb-4">Your Personal AI Fitness Assistant</h2>
        <p className="text-xl mb-8 max-w-2xl">
          Get personalized workout and diet plans tailored to your goals, fitness level, and preferences.
        </p>
        <Link href="/auth/signin">
          <Button size="lg" className="px-8 py-6 text-lg">
            Start Free Today
          </Button>
        </Link>
      </main>
    </div>
  );
}
```

### Step 2.6: Git Commit

```bash
git add .
git commit -m "feat: UI foundation with auth, Tailwind, Shadcn, NextAuth setup"
```

---

## Phase 3: Database & Data Layer (3 Hours)

### Step 3.1: Create API Routes for Fitness Profile

Create `src/app/api/profile/route.ts`:

```typescript
import { auth } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { fitnessProfile: true },
  });

  return NextResponse.json(user);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const data = await req.json();

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const profile = await prisma.fitnessProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: { userId: user.id, ...data },
  });

  return NextResponse.json(profile);
}
```

### Step 3.2: Create Plans API

Create `src/app/api/plans/route.ts`:

```typescript
import { auth } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const plans = await prisma.plan.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(plans);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const { type, title, content } = await req.json();

  const plan = await prisma.plan.create({
    data: {
      userId: user.id,
      type,
      title,
      content,
    },
  });

  return NextResponse.json(plan);
}
```

### Step 3.3: Git Commit

```bash
git add .
git commit -m "feat: database API routes for profile and plans"
```

---

## Phase 4: Core Features - Plan Generation with Gemini (7 Hours)

### Step 4.1: Create Gemini API Route

Create `src/app/api/generate-plan/route.ts`:

```typescript
import { auth } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { fitnessProfile: true },
  });

  if (!user || !user.fitnessProfile) {
    return NextResponse.json(
      { error: 'Please complete your profile first' },
      { status: 400 }
    );
  }

  const { planType } = await req.json(); // "workout" or "diet"

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt =
      planType === 'workout'
        ? generateWorkoutPrompt(user, user.fitnessProfile)
        : generateDietPrompt(user, user.fitnessProfile);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Save to database
    const plan = await prisma.plan.create({
      data: {
        userId: user.id,
        type: planType,
        title: `${planType === 'workout' ? '🏋️ Workout' : '🥗 Diet'} Plan - ${new Date().toLocaleDateString()}`,
        content: responseText,
      },
    });

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Failed to generate plan' },
      { status: 500 }
    );
  }
}

function generateWorkoutPrompt(user: any, profile: any) {
  return `
Generate a detailed workout plan for:
- Name: ${user.name || 'User'}
- Age: ${profile.age}
- Gender: ${profile.gender}
- Height: ${profile.heightCm}cm
- Weight: ${profile.weightKg}kg
- Fitness Goal: ${profile.goal}
- Current Level: ${profile.fitnessLevel}
- Location: ${profile.location}

Provide a 7-day workout plan with:
1. Daily exercises with sets and reps
2. Rest days
3. Exercise descriptions
4. Tips for proper form

Format as a clear, readable plan.
  `;
}

function generateDietPrompt(user: any, profile: any) {
  return `
Generate a detailed diet plan for:
- Name: ${user.name || 'User'}
- Age: ${profile.age}
- Gender: ${profile.gender}
- Height: ${profile.heightCm}cm
- Weight: ${profile.weightKg}kg
- Fitness Goal: ${profile.goal}
- Dietary Preference: ${profile.dietaryPref}
- Medical History: ${profile.medicalHistory || 'None'}

Provide a 7-day meal plan with:
1. Breakfast, lunch, dinner, and snacks
2. Calorie estimates
3. Nutritional breakdown (carbs, protein, fat)
4. Hydration tips

Format as a clear, readable plan.
  `;
}
```

### Step 4.2: Create Profile Form Component

Create `src/components/profile-form.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function ProfileForm({ onProfileSaved }: { onProfileSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    heightCm: '',
    weightKg: '',
    goal: '',
    fitnessLevel: '',
    location: '',
    dietaryPref: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: parseInt(formData.age),
          gender: formData.gender,
          heightCm: parseFloat(formData.heightCm),
          weightKg: parseFloat(formData.weightKg),
          goal: formData.goal,
          fitnessLevel: formData.fitnessLevel,
          location: formData.location,
          dietaryPref: formData.dietaryPref,
        }),
      });

      if (response.ok) {
        onProfileSaved();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Complete Your Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(v) => handleSelectChange('gender', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="heightCm">Height (cm)</Label>
              <Input
                id="heightCm"
                name="heightCm"
                type="number"
                step="0.1"
                value={formData.heightCm}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="weightKg">Weight (kg)</Label>
              <Input
                id="weightKg"
                name="weightKg"
                type="number"
                step="0.1"
                value={formData.weightKg}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="goal">Fitness Goal</Label>
            <Select value={formData.goal} onValueChange={(v) => handleSelectChange('goal', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select goal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Flexibility">Flexibility</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="fitnessLevel">Current Fitness Level</Label>
            <Select value={formData.fitnessLevel} onValueChange={(v) => handleSelectChange('fitnessLevel', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Workout Location</Label>
            <Select value={formData.location} onValueChange={(v) => handleSelectChange('location', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Home">Home</SelectItem>
                <SelectItem value="Gym">Gym</SelectItem>
                <SelectItem value="Outdoor">Outdoor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="dietaryPref">Dietary Preference</Label>
            <Select value={formData.dietaryPref} onValueChange={(v) => handleSelectChange('dietaryPref', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Veg">Vegetarian</SelectItem>
                <SelectItem value="Non-Veg">Non-Vegetarian</SelectItem>
                <SelectItem value="Vegan">Vegan</SelectItem>
                <SelectItem value="Keto">Keto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

### Step 4.3: Create Dashboard Page

Create `src/app/dashboard/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProfileForm } from '@/components/profile-form';

export default function Dashboard() {
  const { data: session } = useSession();
  const [profileComplete, setProfileComplete] = useState(false);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchPlans();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfileComplete(!!data.fitnessProfile);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/plans');
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const generatePlan = async (type: 'workout' | 'diet') => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType: type }),
      });

      if (res.ok) {
        await fetchPlans();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <nav className="border-b bg-white dark:bg-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">💪 AI Fitness Coach</h1>
          <div className="flex gap-4 items-center">
            <span className="text-sm">{session?.user?.email}</span>
            <Button variant="outline" onClick={() => signOut()}>
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">
        {!profileComplete ? (
          <div className="max-w-md mx-auto">
            <ProfileForm onProfileSaved={() => setProfileComplete(true)} />
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>🏋️ Workout Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => generatePlan('workout')}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Generating...' : 'Generate Workout Plan'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>🥗 Diet Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => generatePlan('diet')}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Generating...' : 'Generate Diet Plan'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4">Your Plans</h2>
              <div className="space-y-4">
                {plans.map((plan) => (
                  <Card key={plan.id}>
                    <CardHeader>
                      <CardTitle>{plan.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="whitespace-pre-wrap text-sm">
                        {plan.content.substring(0, 300)}...
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
```

### Step 4.4: Git Commit

```bash
git add .
git commit -m "feat: Gemini AI integration for plan generation"
```

---

## Phase 5: Polish, Export & Deployment (6 Hours)

### Step 5.1: Add Zod Validation for Forms

```bash
npm install zod
```

Create `src/lib/validations.ts`:

```typescript
import { z } from 'zod';

export const profileSchema = z.object({
  age: z.number().min(18).max(120),
  gender: z.enum(['Male', 'Female', 'Other']),
  heightCm: z.number().positive(),
  weightKg: z.number().positive(),
  goal: z.string().min(1),
  fitnessLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  location: z.enum(['Home', 'Gym', 'Outdoor']),
  dietaryPref: z.string().min(1),
});
```

### Step 5.2: Add PDF Export

```bash
npm install jspdf html2canvas
```

Create `src/components/export-pdf.tsx`:

```typescript
'use client';

import { Button } from '@/components/ui/button';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function ExportPDF({ planContent, planTitle }: { planContent: string; planTitle: string }) {
  const handleExport = async () => {
    const element = document.getElementById('plan-content');
    if (!element) return;

    const canvas = await html2canvas(element);
    const pdf = new jsPDF();
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 10, 10, 190, 277);
    pdf.save(`${planTitle}.pdf`);
  };

  return (
    <Button onClick={handleExport} variant="outline">
      📥 Export as PDF
    </Button>
  );
}
```

### Step 5.3: Test Locally

```bash
npm run dev
# Visit http://localhost:3000
```

### Step 5.4: Deploy to Vercel

```bash
# Make sure all code is committed
git add .
git commit -m "feat: PDF export and validation"

# Push to GitHub
git push origin main

# In Vercel dashboard:
# 1. Click "Add New Project"
# 2. Select your GitHub repo
# 3. Configure environment variables (DATABASE_URL, GEMINI_API_KEY, SUPABASE_URL, etc.)
# 4. Click "Deploy"
```

Or use CLI:

```bash
npm i -g vercel
vercel login
vercel
```

### Step 5.5: Final Git Commit

```bash
git add .
git commit -m "chore: project complete and deployed to Vercel"
```

---

## Key Differences Between React & Next.js (Important for You)

| React | Next.js |
|-------|---------|
| Client-side rendering only | Server-side rendering, static generation, API routes |
| Manual routing setup | File-based routing (automatic) |
| State management everywhere | Server Components reduce state | 
| SPA build | SSR/SSG optimized for SEO |
| Separate frontend/backend | Full-stack in one repo |
| Props drilling | Middleware, layout trees |

---

## Common Issues & Fixes

### Issue: "GEMINI_API_KEY not found"
- **Fix**: Ensure `.env.local` has the key and restart dev server with `npm run dev`

### Issue: "Prisma Client not generated"
- **Fix**: Run `npx prisma generate && npx prisma db push`

### Issue: NextAuth callback URL mismatch
- **Fix**: Ensure `NEXTAUTH_URL` matches your domain (localhost:3000 for dev, your Vercel URL for prod)

### Issue: Database connection refused
- **Fix**: Check Supabase URL and service role key in `.env.local`; verify IP whitelist in Supabase settings

---

## Submission Checklist

- [ ] Live app deployed on Vercel
- [ ] GitHub repo with all source code
- [ ] README with setup instructions
- [ ] Demo video (screen recording of full workflow)
- [ ] All features working (profile → plan generation → export)
- [ ] Responsive design (mobile + desktop)
- [ ] Dark/light mode toggle working

---

## Time Tips to Stay on Schedule

1. **Use templates**: Copy-paste components, modify as needed
2. **Skip nice-to-haves**: No animations/transitions initially; add after core works
3. **Test incrementally**: Deploy after each phase to catch issues early
4. **Focus on MVP**: Basic forms > fancy UI; working AI > perfect design
5. **Git frequently**: Commit every 30 mins so you can revert if needed

---

## Next Steps After Launch

- Add image generation for exercises/meals (Replicate or Gemini Vision)
- Voice features with ElevenLabs TTS
- User favorites and history
- Social sharing
- Mobile app version
- Stripe payments for premium features

Good luck! You've got this. 💪

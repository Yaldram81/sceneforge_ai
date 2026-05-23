'use client';

import { motion } from 'framer-motion';
import {
  Clapperboard,
  FileText,
  Users,
  LayoutGrid,
  Palette,
  MapPin,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Film,
  Camera,
  Wand2,
  Play,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { AppView } from '@/lib/types';
import { toast } from 'sonner';

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6 } },
};

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  description: string;
  view: AppView;
  color: string;
  bgColor: string;
}

const features: FeatureCard[] = [
  {
    icon: <FileText className="h-6 w-6" />,
    title: 'Script Analyzer',
    description: 'Upload your screenplay and let AI extract characters, scenes, themes, tone, and budget estimates.',
    view: 'script-analyzer',
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/10',
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: 'Character Builder',
    description: 'Generate rich character profiles with backstories, personalities, and AI-generated visual portraits.',
    view: 'characters',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-400/10',
  },
  {
    icon: <LayoutGrid className="h-6 w-6" />,
    title: 'Storyboard Creator',
    description: 'Transform scenes into visual storyboards with AI-generated panels, camera angles, and shot lists.',
    view: 'storyboard',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-400/10',
  },
  {
    icon: <Palette className="h-6 w-6" />,
    title: 'Concept Art Studio',
    description: 'Generate stunning concept art for sets, props, vehicles, and environments with cinematic quality.',
    view: 'concept-art',
    color: 'text-rose-400',
    bgColor: 'bg-rose-400/10',
  },
  {
    icon: <MapPin className="h-6 w-6" />,
    title: 'Location Scout',
    description: 'Search real-world filming locations with AI-powered recommendations and visual references.',
    view: 'location-scout',
    color: 'text-orange-400',
    bgColor: 'bg-orange-400/10',
  },
  {
    icon: <MessageSquare className="h-6 w-6" />,
    title: 'AI Assistant',
    description: 'Chat with a film production expert AI for creative decisions, technical guidance, and brainstorming.',
    view: 'ai-assistant',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
  },
];

const stats = [
  { label: 'AI Models', value: '6+', icon: <Sparkles className="h-4 w-4" /> },
  { label: 'Production Tools', value: '6', icon: <Film className="h-4 w-4" /> },
  { label: 'Export Formats', value: '10+', icon: <Camera className="h-4 w-4" /> },
  { label: 'Time Saved', value: '80%', icon: <Wand2 className="h-4 w-4" /> },
];

export function LandingView() {
  const { setView, createProject, projects, selectProject, currentProject } = useAppStore();

  const handleGetStarted = async () => {
    if (currentProject) {
      setView('script-analyzer');
      return;
    }

    // If projects exist, select the most recent one
    if (projects.length > 0) {
      await selectProject(projects[0].id);
      setView('script-analyzer');
      return;
    }

    // Create a default project
    const project = await createProject({
      title: 'My First Production',
      description: 'A new film pre-production project powered by AI.',
      genre: 'Drama',
    });
    if (project) {
      await selectProject(project.id);
      toast.success(`Welcome! Project "${project.title}" created.`);
      setView('script-analyzer');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="absolute inset-0 -z-10">
        {/* Gradient orbs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[128px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-rose-500/5 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-amber-500/3 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Film grain overlay */}
      <div className="film-grain absolute inset-0 -z-5 pointer-events-none opacity-30" />

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="flex flex-col items-center justify-center px-4 pt-12 pb-10 md:pt-20 md:pb-16">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center text-center max-w-4xl mx-auto"
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-6 px-4 py-1.5 text-xs border-primary/30 bg-primary/5 text-primary"
              >
                <Sparkles className="mr-1.5 h-3 w-3" />
                AI-Powered Pre-Production
              </Badge>
            </motion.div>

            {/* Main Title */}
            <motion.h1
              variants={fadeUp}
              className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl gradient-text"
            >
              SceneForge AI
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="mt-4 text-lg text-muted-foreground max-w-2xl sm:text-xl md:text-2xl"
            >
              Transform your screenplay into a complete pre-production package.
              Script analysis, character generation, storyboarding, concept art — all powered by AI.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-col sm:flex-row items-center gap-3"
            >
              <Button
                size="lg"
                className="gap-2 px-8 py-6 text-base font-semibold glow-amber"
                onClick={handleGetStarted}
              >
                <Play className="h-4 w-4" />
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="gap-2 px-8 py-6 text-base"
                onClick={() => {
                  const el = document.getElementById('features');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore Tools
              </Button>
            </motion.div>

            {/* Mini stat pills */}
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                No credit card required
              </span>
              <Separator orientation="vertical" className="h-3" />
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                AI-powered analysis
              </span>
              <Separator orientation="vertical" className="h-3" />
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
                Export anywhere
              </span>
            </motion.div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="px-4 py-8">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
            className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={fadeUp}>
                <Card className="border-border/30 bg-card/50 backdrop-blur-sm text-center hover:border-primary/20 transition-colors">
                  <CardContent className="p-4 md:p-6">
                    <div className="flex items-center justify-center gap-2 text-primary mb-2">
                      {stat.icon}
                    </div>
                    <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" className="px-4 py-10 md:py-14">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
            className="max-w-6xl mx-auto"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="text-center mb-10">
              <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5 text-primary">
                <Film className="mr-1.5 h-3 w-3" />
                Production Suite
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                Everything You Need for Pre-Production
              </h2>
              <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
                From script to storyboard, our AI tools streamline every step of your creative workflow.
              </p>
            </motion.div>

            {/* Feature cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {features.map((feature) => (
                <motion.div key={feature.title} variants={fadeUp}>
                  <Card
                    className="group cursor-pointer border-border/30 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 h-full"
                    onClick={() => {
                      if (!useAppStore.getState().currentProject) {
                        handleGetStarted();
                      } else {
                        setView(feature.view);
                      }
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col gap-4">
                        <div
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.bgColor} ${feature.color} group-hover:scale-110 transition-transform duration-300`}
                        >
                          {feature.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                            {feature.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                            {feature.description}
                          </p>
                        </div>
                        <div className="flex items-center text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <span>Open tool</span>
                          <ArrowRight className="ml-1 h-3 w-3" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Workflow Section */}
        <section className="px-4 py-10 md:py-14">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
            className="max-w-4xl mx-auto"
          >
            <motion.div variants={fadeUp} className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                How It Works
              </h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                Three simple steps to transform your screenplay into a production-ready package.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  title: 'Upload Your Script',
                  description: 'Paste or upload your screenplay. Our AI instantly analyzes structure, characters, and scenes.',
                  icon: <FileText className="h-6 w-6" />,
                },
                {
                  step: '02',
                  title: 'Generate Assets',
                  description: 'AI creates character portraits, storyboards, concept art, and location suggestions.',
                  icon: <Wand2 className="h-6 w-6" />,
                },
                {
                  step: '03',
                  title: 'Refine & Export',
                  description: 'Iterate with AI assistance, refine every asset, and export your complete pre-production package.',
                  icon: <Clapperboard className="h-6 w-6" />,
                },
              ].map((item, i) => (
                <motion.div key={item.step} variants={fadeUp}>
                  <div className="relative flex flex-col items-center text-center gap-3 p-6 rounded-2xl border border-border/30 bg-card/30">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground px-2.5">
                        Step {item.step}
                      </Badge>
                    </div>
                    <div className="mt-2 rounded-xl bg-primary/10 p-4 text-primary">
                      {item.icon}
                    </div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                    {i < 2 && (
                      <div className="hidden md:block absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 text-primary/40">
                        <ArrowRight className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-12 md:py-16">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div
              variants={fadeUp}
              className="relative rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/5 to-transparent p-8 md:p-12 glow-amber"
            >
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                Ready to Bring Your Vision to Life?
              </h2>
              <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
                Start your first project and experience the power of AI-driven film pre-production.
              </p>
              <Button
                size="lg"
                className="mt-6 gap-2 px-8 py-6 text-base font-semibold"
                onClick={handleGetStarted}
              >
                <Sparkles className="h-4 w-4" />
                Start Creating
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/30 px-4 py-8">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clapperboard className="h-4 w-4 text-primary" />
              <span>SceneForge AI</span>
              <Separator orientation="vertical" className="h-3" />
              <span>AI-Powered Pre-Production Studio</span>
            </div>
            <div className="text-xs text-muted-foreground">
              Built with AI &bull; For Filmmakers
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

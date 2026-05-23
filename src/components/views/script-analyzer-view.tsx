'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Sparkles,
  Save,
  Loader2,
  Users,
  Clapperboard,
  Palette,
  DollarSign,
  Clock,
  MapPin,
  Heart,
  ChevronRight,
  BookOpen,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { useAppStore } from '@/lib/store';
import type { ScriptAnalysis } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// ---------------------------------------------------------------------------
// Budget level helper
// ---------------------------------------------------------------------------
function budgetToLevel(budget: string): { value: number; label: string; color: string } {
  const lower = budget.toLowerCase();
  if (lower.includes('blockbuster') || lower.includes('very high'))
    return { value: 100, label: 'Blockbuster', color: 'bg-amber-500' };
  if (lower.includes('high'))
    return { value: 75, label: 'High', color: 'bg-amber-400' };
  if (lower.includes('medium') || lower.includes('mid'))
    return { value: 50, label: 'Medium', color: 'bg-amber-300' };
  if (lower.includes('low') || lower.includes('micro') || lower.includes('indie'))
    return { value: 25, label: 'Low / Indie', color: 'bg-amber-200' };
  return { value: 50, label: 'Medium', color: 'bg-amber-300' };
}

// ---------------------------------------------------------------------------
// Role badge color mapping
// ---------------------------------------------------------------------------
function roleBadgeClass(role: string): string {
  const r = role.toUpperCase();
  if (r.includes('PROTAGONIST')) return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
  if (r.includes('ANTAGONIST')) return 'bg-rose-600/20 text-rose-400 border-rose-600/30';
  if (r.includes('SUPPORTING')) return 'bg-rose-400/15 text-rose-300 border-rose-400/25';
  return 'bg-rose-500/10 text-rose-300/80 border-rose-500/20';
}

// ---------------------------------------------------------------------------
// Time-of-day icon
// ---------------------------------------------------------------------------
function timeIcon(tod: string): React.ReactNode {
  const t = tod.toUpperCase();
  if (t.includes('DAWN')) return <span className="text-amber-300">&#9788;</span>;
  if (t.includes('DUSK')) return <span className="text-orange-400">&#127749;</span>;
  if (t.includes('NIGHT')) return <span className="text-slate-300">&#127769;</span>;
  return <span className="text-amber-400">&#9728;</span>; // DAY default
}

// ===========================================================================
// Main Component
// ===========================================================================
export default function ScriptAnalyzerView() {
  const { currentProject, addCharacter, addScene, selectProject } = useAppStore();

  const [scriptText, setScriptText] = useState('');
  const [analysis, setAnalysis] = useState<ScriptAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -----------------------------------------------------------------------
  // Analyze
  // -----------------------------------------------------------------------
  const handleAnalyze = useCallback(async () => {
    if (!scriptText.trim()) {
      toast.error('Please paste a script before analyzing.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);
    setError(null);

    try {
      const res = await fetch('/api/ai/analyze-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script: scriptText }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Analysis failed');
      }

      const data: ScriptAnalysis = await res.json();
      setAnalysis(data);
      toast.success('Script analysis complete!');

      // Also save the script + logline to the project if we have one
      if (currentProject) {
        await fetch(`/api/projects/${currentProject.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            script: scriptText,
            logline: data.logline,
            genre: data.genre,
          }),
        });
        await selectProject(currentProject.id);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
    }
  }, [scriptText, currentProject, selectProject]);

  // -----------------------------------------------------------------------
  // Save to project
  // -----------------------------------------------------------------------
  const handleSaveToProject = useCallback(async () => {
    if (!analysis || !currentProject) return;

    setIsSaving(true);
    let savedChars = 0;
    let savedScenes = 0;

    try {
      // Save characters
      for (const char of analysis.characters) {
        try {
          await addCharacter({
            projectId: currentProject.id,
            name: char.name,
            role: char.role,
            description: char.description,
            backstory: '',
            personality: '',
            appearance: '',
            portraitB64: '',
            order: savedChars,
          });
          savedChars++;
        } catch {
          // skip individual failures
        }
      }

      // Save scenes
      for (const scene of analysis.scenes) {
        try {
          await addScene({
            projectId: currentProject.id,
            title: scene.title,
            description: scene.description,
            location: scene.location,
            timeOfDay: scene.timeOfDay,
            mood: scene.mood,
            order: savedScenes,
          });
          savedScenes++;
        } catch {
          // skip individual failures
        }
      }

      toast.success(
        `Saved ${savedChars} character${savedChars !== 1 ? 's' : ''} and ${savedScenes} scene${savedScenes !== 1 ? 's' : ''} to project.`
      );

      // Refresh project data
      await selectProject(currentProject.id);
    } catch (err) {
      toast.error('Failed to save some data to project.');
    } finally {
      setIsSaving(false);
    }
  }, [analysis, currentProject, addCharacter, addScene, selectProject]);

  // -----------------------------------------------------------------------
  // Counts
  // -----------------------------------------------------------------------
  const charCount = scriptText.length;
  const wordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0 p-4 md:p-6">
      {/* ============ LEFT PANEL — Script Input ============ */}
      <div className="flex flex-col gap-4 lg:w-[45%] xl:w-[40%] shrink-0 min-h-0">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/20">
            <FileText className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Script Analyzer</h2>
            <p className="text-sm text-muted-foreground">Paste your screenplay for AI analysis</p>
          </div>
        </div>

        {/* Textarea */}
        <div className="relative flex-1 min-h-0">
          <Textarea
            placeholder="Paste your screenplay or script here...&#10;&#10;INT. APARTMENT - NIGHT&#10;&#10;The room is dimly lit. SARAH (30s) stands by the window, staring out at the rain..."
            className="h-full min-h-[280px] lg:min-h-full resize-none bg-zinc-900/60 border-zinc-700/50 focus-visible:border-amber-500/50 focus-visible:ring-amber-500/20 text-sm leading-relaxed placeholder:text-zinc-600"
            value={scriptText}
            onChange={(e) => setScriptText(e.target.value)}
          />
        </div>

        {/* Counts */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>{charCount.toLocaleString()} characters</span>
          <span>{wordCount.toLocaleString()} words</span>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-2">
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !scriptText.trim()}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Analyze Script
              </>
            )}
          </Button>

          <Button
            onClick={handleSaveToProject}
            disabled={!analysis || !currentProject || isSaving}
            variant="outline"
            className="w-full border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
            size="lg"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save to Project
              </>
            )}
          </Button>

          {!currentProject && analysis && (
            <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Select a project first to save results
            </p>
          )}
        </div>
      </div>

      {/* ============ RIGHT PANEL — Analysis Results ============ */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <ScrollArea className="flex-1">
          <AnimatePresence mode="wait">
            {/* --- Loading Skeleton --- */}
            {isAnalyzing && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 pr-4"
              >
                <div className="space-y-3">
                  <Skeleton className="h-8 w-3/4 bg-zinc-800" />
                  <Skeleton className="h-4 w-full bg-zinc-800" />
                  <Skeleton className="h-4 w-5/6 bg-zinc-800" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 bg-zinc-800 rounded-full" />
                  <Skeleton className="h-6 w-20 bg-zinc-800 rounded-full" />
                  <Skeleton className="h-6 w-20 bg-zinc-800 rounded-full" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2 rounded-xl border border-zinc-800 p-4">
                      <Skeleton className="h-5 w-1/2 bg-zinc-800" />
                      <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                      <Skeleton className="h-4 w-2/3 bg-zinc-800" />
                    </div>
                  ))}
                </div>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2 pl-6 border-l-2 border-zinc-800 py-3">
                    <Skeleton className="h-5 w-1/3 bg-zinc-800" />
                    <Skeleton className="h-4 w-2/3 bg-zinc-800" />
                  </div>
                ))}
                <p className="text-center text-sm text-amber-400/70 animate-pulse">
                  AI is reading your script...
                </p>
              </motion.div>
            )}

            {/* --- Error --- */}
            {error && !isAnalyzing && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-16 pr-4 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-rose-500/15 flex items-center justify-center mb-4">
                  <AlertCircle className="w-7 h-7 text-rose-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">Analysis Failed</h3>
                <p className="text-sm text-muted-foreground max-w-sm">{error}</p>
                <Button
                  onClick={handleAnalyze}
                  variant="outline"
                  className="mt-4 border-zinc-700"
                >
                  Try Again
                </Button>
              </motion.div>
            )}

            {/* --- Empty State --- */}
            {!analysis && !isAnalyzing && !error && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 pr-4 text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/15 flex items-center justify-center mb-6">
                  <BookOpen className="w-9 h-9 text-amber-400/60" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No Analysis Yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Paste your screenplay on the left and click &quot;Analyze Script&quot; to get a comprehensive AI-powered breakdown.
                </p>
              </motion.div>
            )}

            {/* --- Analysis Results --- */}
            {analysis && !isAnalyzing && (
              <motion.div
                key="results"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6 pr-4"
              >
                {/* 1. Title & Logline */}
                <motion.div variants={itemVariants}>
                  <Card className="bg-zinc-900/70 border-zinc-800/60 overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl text-amber-50 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-400" />
                        {analysis.title || 'Untitled'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-zinc-300 leading-relaxed italic">
                        &ldquo;{analysis.logline}&rdquo;
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* 2. Genre & Themes */}
                <motion.div variants={itemVariants}>
                  <Card className="bg-zinc-900/70 border-zinc-800/60">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Tag className="w-4 h-4 text-amber-400" />
                        Genre &amp; Themes
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      <Badge
                        className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold px-3 py-1"
                      >
                        {analysis.genre}
                      </Badge>
                      {analysis.themes.map((theme, i) => (
                        <Badge
                          key={i}
                          className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-xs px-3 py-1"
                        >
                          {theme}
                        </Badge>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* 3. Tone Analysis */}
                <motion.div variants={itemVariants}>
                  <Card className="bg-zinc-900/70 border-zinc-800/60">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Palette className="w-4 h-4 text-amber-400" />
                        Tone Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        {analysis.toneAnalysis}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* 4. Characters */}
                {analysis.characters.length > 0 && (
                  <motion.div variants={itemVariants}>
                    <Card className="bg-zinc-900/70 border-zinc-800/60">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          <Users className="w-4 h-4 text-amber-400" />
                          Characters
                          <span className="ml-auto text-xs font-normal text-zinc-500">
                            {analysis.characters.length}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {analysis.characters.map((char, i) => (
                            <motion.div
                              key={i}
                              variants={itemVariants}
                              className="group rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-all duration-200 hover:border-amber-500/30 hover:shadow-[0_0_12px_rgba(245,158,11,0.08)]"
                            >
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <h4 className="font-semibold text-sm text-foreground">
                                  {char.name}
                                </h4>
                                <Badge
                                  className={`text-[10px] px-2 py-0.5 border shrink-0 ${roleBadgeClass(char.role)}`}
                                >
                                  {char.role}
                                </Badge>
                              </div>
                              <p className="text-xs text-zinc-400 leading-relaxed">
                                {char.description}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* 5. Scenes */}
                {analysis.scenes.length > 0 && (
                  <motion.div variants={itemVariants}>
                    <Card className="bg-zinc-900/70 border-zinc-800/60">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          <Clapperboard className="w-4 h-4 text-amber-400" />
                          Scenes
                          <span className="ml-auto text-xs font-normal text-zinc-500">
                            {analysis.scenes.length}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="relative space-y-0">
                          {analysis.scenes.map((scene, i) => (
                            <motion.div
                              key={i}
                              variants={itemVariants}
                              className="relative pl-7 pb-5 last:pb-0"
                            >
                              {/* Timeline connector */}
                              <div className="absolute left-[9px] top-3 bottom-0 w-px bg-zinc-700/60 last:bg-transparent" />
                              {/* Timeline dot */}
                              <div className="absolute left-0 top-1.5 w-[19px] h-[19px] rounded-full border-2 border-amber-500/40 bg-zinc-900 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-amber-500/70" />
                              </div>

                              <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 hover:border-zinc-700 transition-colors">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <h4 className="font-semibold text-sm text-foreground">
                                    {scene.title}
                                  </h4>
                                  <span className="text-sm shrink-0">
                                    {timeIcon(scene.timeOfDay)}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-400 leading-relaxed mb-2">
                                  {scene.description}
                                </p>
                                <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-amber-400/60" />
                                    {scene.location}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-amber-400/60" />
                                    {scene.timeOfDay}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Heart className="w-3 h-3 text-rose-400/60" />
                                    {scene.mood}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* 6. Budget Estimate */}
                <motion.div variants={itemVariants}>
                  <Card className="bg-zinc-900/70 border-zinc-800/60">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-amber-400" />
                        Suggested Budget
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const budget = budgetToLevel(analysis.suggestedBudget);
                        return (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-amber-300">
                                {budget.label}
                              </span>
                              <span className="text-xs text-zinc-500">{budget.value}%</span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-zinc-800 overflow-hidden">
                              <motion.div
                                className={`h-full rounded-full ${budget.color}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${budget.value}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                              />
                            </div>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                              {analysis.suggestedBudget}
                            </p>
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </div>
    </div>
  );
}

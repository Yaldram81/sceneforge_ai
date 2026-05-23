'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import type { Scene, StoryboardPanel } from '@/lib/types';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import {
  Plus,
  Film,
  Clapperboard,
  Camera,
  Sparkles,
  Eye,
  Trash2,
  Clock,
  MapPin,
  ChevronRight,
  Loader2,
  ImagePlus,
  MessageSquare,
  Palette,
  Sun,
  Moon,
  CloudSun,
  Sunrise,
  Sunset,
} from 'lucide-react';

// ─── Constants ───────────────────────────────────────────────────────────────

const CAMERA_ANGLES = [
  'Wide Shot',
  'Medium Shot',
  'Close-Up',
  "Bird's Eye",
  'Low Angle',
  'Over-the-Shoulder',
  'Dutch Angle',
  'Tracking Shot',
] as const;

const MOODS = ['Tense', 'Calm', 'Mysterious', 'Action', 'Romantic'] as const;

const MOOD_COLORS: Record<string, string> = {
  Tense: 'bg-rose-500',
  Calm: 'bg-emerald-500',
  Mysterious: 'bg-amber-500',
  Action: 'bg-red-500',
  Romantic: 'bg-pink-400',
};

const MOOD_TEXT_COLORS: Record<string, string> = {
  Tense: 'text-rose-400',
  Calm: 'text-emerald-400',
  Mysterious: 'text-amber-400',
  Action: 'text-red-400',
  Romantic: 'text-pink-400',
};

const MOOD_BORDER_COLORS: Record<string, string> = {
  Tense: 'border-rose-500/30',
  Calm: 'border-emerald-500/30',
  Mysterious: 'border-amber-500/30',
  Action: 'border-red-500/30',
  Romantic: 'border-pink-400/30',
};

const CAMERA_ANGLE_COLORS: Record<string, string> = {
  'Wide Shot': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'Medium Shot': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'Close-Up': 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  "Bird's Eye": 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  'Low Angle': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  'Over-the-Shoulder': 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  'Dutch Angle': 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  'Tracking Shot': 'bg-teal-500/20 text-teal-300 border-teal-500/30',
};

const TIME_OF_DAY_ICONS: Record<string, typeof Sun> = {
  Morning: Sunrise,
  Day: Sun,
  Afternoon: CloudSun,
  Evening: Sunset,
  Night: Moon,
};

// ─── Types ───────────────────────────────────────────────────────────────────

interface GeneratePanelFormData {
  description: string;
  cameraAngle: string;
  mood: string;
}

interface SceneFormData {
  title: string;
  description: string;
  location: string;
  timeOfDay: string;
  mood: string;
}

// ─── Film Frame Card ─────────────────────────────────────────────────────────

function FilmFrameCard({
  children,
  className,
  hoverRotate = true,
}: {
  children: React.ReactNode;
  className?: string;
  hoverRotate?: boolean;
}) {
  return (
    <motion.div
      className={cn(
        'relative rounded-sm overflow-hidden',
        'border-2 border-neutral-800',
        'shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_4px_20px_rgba(0,0,0,0.5)]',
        'before:absolute before:top-0 before:left-0 before:right-0 before:h-2',
        'before:bg-black before:z-10',
        'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-2',
        'after:bg-black after:z-10',
        className
      )}
      whileHover={hoverRotate ? { rotate: -1, scale: 1.02, zIndex: 10 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

// ─── Film Strip Loading ──────────────────────────────────────────────────────

function FilmStripLoader() {
  return (
    <div className="flex items-center justify-center gap-1 p-4">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-3 h-8 bg-amber-500/60 rounded-[1px]"
          animate={{
            scaleY: [1, 1.8, 1],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.12,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState({ onAddScene }: { onAddScene: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center justify-center h-full min-h-[400px] px-8 text-center"
    >
      <motion.div
        animate={{
          y: [0, -8, 0],
          rotate: [0, 1, -1, 0],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-8"
      >
        <div className="relative">
          <Film className="w-24 h-24 text-amber-500/30" strokeWidth={1} />
          <div className="absolute inset-0 flex items-center justify-center">
            <Clapperboard className="w-10 h-10 text-amber-400/60" strokeWidth={1.5} />
          </div>
        </div>
      </motion.div>

      <h3 className="text-xl font-semibold text-amber-200/80 mb-2">
        Your Storyboard Awaits
      </h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
        Create your first scene to begin visualizing your story. Each scene can
        have multiple storyboard panels with AI-generated imagery.
      </p>

      <Button
        onClick={onAddScene}
        className="bg-amber-600 hover:bg-amber-500 text-white gap-2"
      >
        <Plus className="w-4 h-4" />
        Create Your First Scene
      </Button>
    </motion.div>
  );
}

// ─── No Scene Selected State ─────────────────────────────────────────────────

function NoSceneSelectedState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-full min-h-[400px] px-8 text-center"
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-6"
      >
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 bg-amber-500/10 rounded-full" />
          <div className="absolute inset-2 bg-amber-500/5 rounded-full" />
          <Camera className="absolute inset-0 m-auto w-8 h-8 text-amber-400/50" />
        </div>
      </motion.div>

      <h3 className="text-lg font-medium text-amber-200/70 mb-2">
        Select a Scene
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
        Choose a scene from the timeline to view and manage its storyboard panels.
      </p>
    </motion.div>
  );
}

// ─── Scene Card ──────────────────────────────────────────────────────────────

function SceneCard({
  scene,
  index,
  isSelected,
  onClick,
}: {
  scene: Scene;
  index: number;
  isSelected: boolean;
  onClick: () => void;
}) {
  const moodColor = MOOD_COLORS[scene.mood] || 'bg-neutral-500';
  const moodTextColor = MOOD_TEXT_COLORS[scene.mood] || 'text-neutral-400';
  const moodBorderColor = MOOD_BORDER_COLORS[scene.mood] || 'border-neutral-500/30';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      {/* Timeline connector */}
      <div className="flex items-stretch">
        {/* Timeline line */}
        <div className="flex flex-col items-center mr-3 pt-3">
          <div
            className={cn(
              'w-3 h-3 rounded-full border-2 transition-colors',
              isSelected
                ? 'bg-amber-400 border-amber-400'
                : 'bg-neutral-700 border-neutral-600'
            )}
          />
          <div className="w-0.5 flex-1 bg-neutral-700/60 mt-1" />
        </div>

        {/* Scene card */}
        <motion.div
          className={cn(
            'flex-1 mb-2 p-3 rounded-lg cursor-pointer transition-all',
            'border',
            isSelected
              ? cn('bg-amber-950/30 border-amber-500/40', moodBorderColor)
              : 'bg-card/50 border-border/50 hover:bg-card/80 hover:border-border'
          )}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClick}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-muted-foreground">
                  SC {index + 1}
                </span>
                <div className={cn('w-2 h-2 rounded-full shrink-0', moodColor)} />
              </div>
              <h4
                className={cn(
                  'text-sm font-medium truncate',
                  isSelected ? 'text-amber-200' : 'text-foreground'
                )}
              >
                {scene.title}
              </h4>
            </div>
            <ChevronRight
              className={cn(
                'w-4 h-4 shrink-0 mt-1 transition-colors',
                isSelected ? 'text-amber-400' : 'text-muted-foreground'
              )}
            />
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {scene.location && (
              <Badge
                variant="outline"
                className="text-[10px] px-1.5 py-0 h-5 bg-neutral-800/50 border-neutral-700 text-neutral-300"
              >
                <MapPin className="w-2.5 h-2.5 mr-0.5" />
                {scene.location}
              </Badge>
            )}
            {scene.timeOfDay && (
              <Badge
                variant="outline"
                className="text-[10px] px-1.5 py-0 h-5 bg-neutral-800/50 border-neutral-700 text-neutral-300"
              >
                <Clock className="w-2.5 h-2.5 mr-0.5" />
                {scene.timeOfDay}
              </Badge>
            )}
            {scene.mood && (
              <Badge
                variant="outline"
                className={cn(
                  'text-[10px] px-1.5 py-0 h-5 border',
                  moodTextColor,
                  moodBorderColor
                )}
              >
                {scene.mood}
              </Badge>
            )}
          </div>

          {/* Panel count */}
          {scene.panels && scene.panels.length > 0 && (
            <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground">
              <Film className="w-3 h-3" />
              {scene.panels.length} panel{scene.panels.length !== 1 ? 's' : ''}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─── Storyboard Panel Card ───────────────────────────────────────────────────

function StoryboardPanelCard({
  panel,
  onAnalyze,
  onDelete,
  onNotesChange,
  isAnalyzing,
}: {
  panel: StoryboardPanel;
  onAnalyze: (panel: StoryboardPanel) => void;
  onDelete: (panelId: string) => void;
  onNotesChange: (panelId: string, notes: string) => void;
  isAnalyzing: boolean;
}) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(panel.notes);
  const angleColorClass =
    CAMERA_ANGLE_COLORS[panel.cameraAngle] ||
    'bg-neutral-500/20 text-neutral-300 border-neutral-500/30';

  const handleStartEditing = () => {
    setNotesValue(panel.notes);
    setEditingNotes(true);
  };

  const handleNotesBlur = () => {
    setEditingNotes(false);
    if (notesValue !== panel.notes) {
      onNotesChange(panel.id, notesValue);
    }
  };

  return (
    <FilmFrameCard>
      <div className="pt-2 pb-2">
        {/* Image */}
        <div className="relative aspect-video bg-neutral-900 overflow-hidden">
          {panel.imageUrl ? (
            <img
              src={
                panel.imageUrl.startsWith('data:')
                  ? panel.imageUrl
                  : `data:image/png;base64,${panel.imageUrl}`
              }
              alt={panel.description || 'Storyboard panel'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImagePlus className="w-8 h-8 text-neutral-600" />
            </div>
          )}

          {/* Camera angle badge overlay */}
          {panel.cameraAngle && (
            <div className="absolute top-2 left-2">
              <Badge
                variant="outline"
                className={cn('text-[10px] px-1.5 py-0.5 border backdrop-blur-sm', angleColorClass)}
              >
                <Camera className="w-2.5 h-2.5 mr-1" />
                {panel.cameraAngle}
              </Badge>
            </div>
          )}

          {/* Panel number */}
          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-amber-400 text-[10px] font-mono px-1.5 py-0.5 rounded">
            P{panel.order + 1}
          </div>

          {/* Actions overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 hover:opacity-100 transition-opacity">
            <div className="flex items-center justify-end gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-amber-300 hover:text-amber-200 hover:bg-amber-500/20"
                      onClick={() => onAnalyze(panel)}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Analyze with AI</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/20"
                      onClick={() => onDelete(panel.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete panel</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="p-3 space-y-2">
          {panel.description && (
            <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed">
              {panel.description}
            </p>
          )}

          {/* Notes */}
          <div
            className="cursor-pointer group"
            onClick={handleStartEditing}
          >
            {editingNotes ? (
              <Textarea
                value={notesValue}
                onChange={(e) => setNotesValue(e.target.value)}
                onBlur={handleNotesBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleNotesBlur();
                  }
                }}
                placeholder="Add notes..."
                className="text-[11px] min-h-[40px] bg-neutral-800/50 border-neutral-700 text-neutral-300 placeholder:text-neutral-600 resize-none"
                autoFocus
              />
            ) : (
              <div className="text-[11px] text-neutral-500 group-hover:text-neutral-400 transition-colors flex items-start gap-1">
                <MessageSquare className="w-3 h-3 mt-0.5 shrink-0" />
                <span className="italic">
                  {panel.notes || 'Click to add notes...'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </FilmFrameCard>
  );
}

// ─── Analysis Dialog ─────────────────────────────────────────────────────────

function AnalysisDialog({
  isOpen,
  onClose,
  analysis,
  isLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  analysis: string | null;
  isLoading: boolean;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg bg-neutral-900 border-neutral-700">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-200">
            <Eye className="w-5 h-5" />
            AI Image Analysis
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 flex flex-col items-center gap-3">
            <FilmStripLoader />
            <p className="text-sm text-muted-foreground">Analyzing panel...</p>
          </div>
        ) : analysis ? (
          <ScrollArea className="max-h-96">
            <div className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
              {analysis}
            </div>
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground">No analysis available.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function StoryboardView() {
  const { currentProject, addScene, addStoryboardPanel, deleteStoryboardPanel, updateStoryboardPanel } =
    useAppStore();

  // Local state
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [isAddSceneOpen, setIsAddSceneOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generatingPanels, setGeneratingPanels] = useState<Set<string>>(new Set());
  const [analyzingPanelId, setAnalyzingPanelId] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);

  // Form state
  const [sceneForm, setSceneForm] = useState<SceneFormData>({
    title: '',
    description: '',
    location: '',
    timeOfDay: '',
    mood: '',
  });
  const [panelForm, setPanelForm] = useState<GeneratePanelFormData>({
    description: '',
    cameraAngle: 'Wide Shot',
    mood: '',
  });

  // Derived state
  const scenes = currentProject?.scenes || [];
  const selectedScene = scenes.find((s) => s.id === selectedSceneId) || null;
  const panels = selectedScene?.panels || [];

  // Reset selection when project changes
  useEffect(() => {
    setSelectedSceneId(null);
  }, [currentProject?.id]);

  // ─── Handlers ────────────────────────────────────────────────────────────

  const handleAddScene = useCallback(async () => {
    if (!currentProject || !sceneForm.title.trim()) return;

    await addScene({
      projectId: currentProject.id,
      title: sceneForm.title.trim(),
      description: sceneForm.description.trim(),
      location: sceneForm.location.trim(),
      timeOfDay: sceneForm.timeOfDay.trim(),
      mood: sceneForm.mood.trim(),
      order: scenes.length,
    });

    setSceneForm({
      title: '',
      description: '',
      location: '',
      timeOfDay: '',
      mood: '',
    });
    setIsAddSceneOpen(false);
  }, [currentProject, sceneForm, addScene, scenes.length]);

  const handleGeneratePanel = useCallback(async () => {
    if (!selectedScene || !panelForm.description.trim()) return;

    const tempId = `temp-${Date.now()}`;
    setGeneratingPanels((prev) => new Set(prev).add(tempId));
    setIsGenerateOpen(false);

    try {
      // Call AI to generate storyboard image
      const res = await fetch('/api/ai/generate-storyboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: panelForm.description.trim(),
          cameraAngle: panelForm.cameraAngle,
          mood: panelForm.mood || selectedScene.mood,
          location: selectedScene.location,
          timeOfDay: selectedScene.timeOfDay,
        }),
      });

      if (!res.ok) throw new Error('Failed to generate storyboard');

      const { image } = await res.json();

      // Save panel to DB
      await addStoryboardPanel({
        sceneId: selectedScene.id,
        description: panelForm.description.trim(),
        imageUrl: image,
        cameraAngle: panelForm.cameraAngle,
        notes: '',
        order: panels.length,
      });

      setPanelForm({
        description: '',
        cameraAngle: 'Wide Shot',
        mood: '',
      });
    } catch (error) {
      console.error('Failed to generate panel:', error);
    } finally {
      setGeneratingPanels((prev) => {
        const next = new Set(prev);
        next.delete(tempId);
        return next;
      });
    }
  }, [selectedScene, panelForm, addStoryboardPanel, panels.length]);

  const handleAnalyzePanel = useCallback(
    async (panel: StoryboardPanel) => {
      if (!panel.imageUrl) return;

      setAnalyzingPanelId(panel.id);
      setIsAnalysisLoading(true);
      setAnalysisResult(null);
      setIsAnalysisOpen(true);

      try {
        const res = await fetch('/api/ai/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: panel.imageUrl }),
        });

        if (!res.ok) throw new Error('Failed to analyze image');

        const { analysis } = await res.json();
        setAnalysisResult(analysis);
      } catch (error) {
        console.error('Failed to analyze panel:', error);
        setAnalysisResult('Failed to analyze this panel. Please try again.');
      } finally {
        setIsAnalysisLoading(false);
        setAnalyzingPanelId(null);
      }
    },
    []
  );

  const handleDeletePanel = useCallback(
    async (panelId: string) => {
      await deleteStoryboardPanel(panelId);
    },
    [deleteStoryboardPanel]
  );

  const handleNotesChange = useCallback(
    async (panelId: string, notes: string) => {
      await updateStoryboardPanel(panelId, { notes });
    },
    [updateStoryboardPanel]
  );

  // ─── Render ──────────────────────────────────────────────────────────────

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center">
          <Film className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Select a project to start storyboarding</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0">
      {/* ─── LEFT PANEL: Scene List ─── */}
      <div className="w-64 shrink-0 border-r border-border/50 flex flex-col bg-card/30">
        {/* Header */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clapperboard className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-amber-200">Scenes</h2>
            </div>
            <Badge variant="outline" className="text-[10px] h-5 bg-neutral-800/50 border-neutral-700">
              {scenes.length}
            </Badge>
          </div>

          <Dialog open={isAddSceneOpen} onOpenChange={setIsAddSceneOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                className="w-full bg-amber-600 hover:bg-amber-500 text-white gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Scene
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-700 max-w-md">
              <DialogHeader>
                <DialogTitle className="text-amber-200 flex items-center gap-2">
                  <Clapperboard className="w-5 h-5" />
                  New Scene
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label className="text-neutral-300 text-xs">Title *</Label>
                  <Input
                    value={sceneForm.title}
                    onChange={(e) =>
                      setSceneForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="e.g. The Chase"
                    className="bg-neutral-800/50 border-neutral-700 text-neutral-200 placeholder:text-neutral-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-neutral-300 text-xs">Description</Label>
                  <Textarea
                    value={sceneForm.description}
                    onChange={(e) =>
                      setSceneForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Brief scene description..."
                    className="bg-neutral-800/50 border-neutral-700 text-neutral-200 placeholder:text-neutral-600 resize-none min-h-[60px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-neutral-300 text-xs">Location</Label>
                    <Input
                      value={sceneForm.location}
                      onChange={(e) =>
                        setSceneForm((f) => ({ ...f, location: e.target.value }))
                      }
                      placeholder="e.g. Warehouse"
                      className="bg-neutral-800/50 border-neutral-700 text-neutral-200 placeholder:text-neutral-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-neutral-300 text-xs">Time of Day</Label>
                    <Select
                      value={sceneForm.timeOfDay}
                      onValueChange={(v) =>
                        setSceneForm((f) => ({ ...f, timeOfDay: v }))
                      }
                    >
                      <SelectTrigger className="bg-neutral-800/50 border-neutral-700 text-neutral-200">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent className="bg-neutral-800 border-neutral-700">
                        {['Morning', 'Day', 'Afternoon', 'Evening', 'Night'].map(
                          (t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-neutral-300 text-xs">Mood</Label>
                  <Select
                    value={sceneForm.mood}
                    onValueChange={(v) =>
                      setSceneForm((f) => ({ ...f, mood: v }))
                    }
                  >
                    <SelectTrigger className="bg-neutral-800/50 border-neutral-700 text-neutral-200">
                      <SelectValue placeholder="Select mood..." />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      {MOODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          <div className="flex items-center gap-2">
                            <div className={cn('w-2 h-2 rounded-full', MOOD_COLORS[m])} />
                            {m}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost" className="text-neutral-400">
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  onClick={handleAddScene}
                  disabled={!sceneForm.title.trim()}
                  className="bg-amber-600 hover:bg-amber-500 text-white"
                >
                  Create Scene
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Scene list */}
        <ScrollArea className="flex-1 px-2 py-2">
          {scenes.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-xs text-muted-foreground">
                No scenes yet. Add one to start.
              </p>
            </div>
          ) : (
            <div>
              {scenes.map((scene, index) => (
                <SceneCard
                  key={scene.id}
                  scene={scene}
                  index={index}
                  isSelected={selectedSceneId === scene.id}
                  onClick={() => setSelectedSceneId(scene.id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* ─── RIGHT PANEL: Storyboard Panels ─── */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedScene ? (
          <>
            {/* Scene header */}
            <div className="p-4 border-b border-border/50 bg-card/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-amber-500/80">
                      SCENE {scenes.indexOf(selectedScene) + 1}
                    </span>
                    {selectedScene.mood && (
                      <div
                        className={cn(
                          'w-2 h-2 rounded-full',
                          MOOD_COLORS[selectedScene.mood] || 'bg-neutral-500'
                        )}
                      />
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">
                    {selectedScene.title}
                  </h2>
                </div>

                <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-500 text-white gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Panel
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-neutral-900 border-neutral-700 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-amber-200 flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Generate Storyboard Panel
                      </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                      <div className="space-y-2">
                        <Label className="text-neutral-300 text-xs">
                          Scene Description *
                        </Label>
                        <Textarea
                          value={panelForm.description}
                          onChange={(e) =>
                            setPanelForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Describe what happens in this shot..."
                          className="bg-neutral-800/50 border-neutral-700 text-neutral-200 placeholder:text-neutral-600 resize-none min-h-[80px]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-neutral-300 text-xs">
                            Camera Angle
                          </Label>
                          <Select
                            value={panelForm.cameraAngle}
                            onValueChange={(v) =>
                              setPanelForm((f) => ({ ...f, cameraAngle: v }))
                            }
                          >
                            <SelectTrigger className="bg-neutral-800/50 border-neutral-700 text-neutral-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-neutral-800 border-neutral-700">
                              {CAMERA_ANGLES.map((angle) => (
                                <SelectItem key={angle} value={angle}>
                                  <div className="flex items-center gap-2">
                                    <Camera className="w-3 h-3" />
                                    {angle}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-neutral-300 text-xs">Mood</Label>
                          <Select
                            value={panelForm.mood}
                            onValueChange={(v) =>
                              setPanelForm((f) => ({ ...f, mood: v }))
                            }
                          >
                            <SelectTrigger className="bg-neutral-800/50 border-neutral-700 text-neutral-200">
                              <SelectValue placeholder="Use scene mood" />
                            </SelectTrigger>
                            <SelectContent className="bg-neutral-800 border-neutral-700">
                              {MOODS.map((m) => (
                                <SelectItem key={m} value={m}>
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={cn(
                                        'w-2 h-2 rounded-full',
                                        MOOD_COLORS[m]
                                      )}
                                    />
                                    {m}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Scene context hints */}
                      <div className="flex flex-wrap gap-1.5">
                        {selectedScene.location && (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-neutral-800/50 border-neutral-700 text-neutral-400"
                          >
                            <MapPin className="w-2.5 h-2.5 mr-0.5" />
                            {selectedScene.location}
                          </Badge>
                        )}
                        {selectedScene.timeOfDay && (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-neutral-800/50 border-neutral-700 text-neutral-400"
                          >
                            <Clock className="w-2.5 h-2.5 mr-0.5" />
                            {selectedScene.timeOfDay}
                          </Badge>
                        )}
                        {selectedScene.mood && (
                          <Badge
                            variant="outline"
                            className={cn(
                              'text-[10px] border',
                              MOOD_TEXT_COLORS[selectedScene.mood] || 'text-neutral-400',
                              MOOD_BORDER_COLORS[selectedScene.mood] || 'border-neutral-700'
                            )}
                          >
                            {selectedScene.mood}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="ghost" className="text-neutral-400">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button
                        onClick={handleGeneratePanel}
                        disabled={!panelForm.description.trim()}
                        className="bg-amber-600 hover:bg-amber-500 text-white gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Generate
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Scene description */}
              {selectedScene.description && (
                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                  {selectedScene.description}
                </p>
              )}

              {/* Scene meta badges */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedScene.location && (
                  <Badge
                    variant="outline"
                    className="text-[10px] bg-neutral-800/30 border-neutral-700/50 text-neutral-400"
                  >
                    <MapPin className="w-2.5 h-2.5 mr-0.5" />
                    {selectedScene.location}
                  </Badge>
                )}
                {selectedScene.timeOfDay && (
                  <Badge
                    variant="outline"
                    className="text-[10px] bg-neutral-800/30 border-neutral-700/50 text-neutral-400"
                  >
                    {(() => {
                      const Icon = TIME_OF_DAY_ICONS[selectedScene.timeOfDay] || Clock;
                      return <Icon className="w-2.5 h-2.5 mr-0.5" />;
                    })()}
                    {selectedScene.timeOfDay}
                  </Badge>
                )}
                {selectedScene.mood && (
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] border',
                      MOOD_TEXT_COLORS[selectedScene.mood],
                      MOOD_BORDER_COLORS[selectedScene.mood]
                    )}
                  >
                    <Palette className="w-2.5 h-2.5 mr-0.5" />
                    {selectedScene.mood}
                  </Badge>
                )}
              </div>
            </div>

            {/* Panels grid */}
            <ScrollArea className="flex-1">
              <div className="p-4">
                {panels.length === 0 && generatingPanels.size === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <div className="relative mb-4">
                      <Camera className="w-12 h-12 text-amber-500/20" />
                      <Sparkles className="w-5 h-5 text-amber-400/40 absolute -top-1 -right-1" />
                    </div>
                    <h3 className="text-sm font-medium text-amber-200/70 mb-1">
                      No Panels Yet
                    </h3>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      Generate your first storyboard panel for this scene using AI.
                    </p>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                      {panels.map((panel) => (
                        <motion.div
                          key={panel.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        >
                          <StoryboardPanelCard
                            panel={panel}
                            onAnalyze={handleAnalyzePanel}
                            onDelete={handleDeletePanel}
                            onNotesChange={handleNotesChange}
                            isAnalyzing={analyzingPanelId === panel.id}
                          />
                        </motion.div>
                      ))}

                      {/* Loading skeleton for generating panels */}
                      {generatingPanels.size > 0 &&
                        [...generatingPanels].map((tempId) => (
                          <motion.div
                            key={tempId}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                          >
                            <FilmFrameCard hoverRotate={false}>
                              <div className="pt-2 pb-2">
                                <Skeleton className="aspect-video bg-neutral-800" />
                                <div className="p-3 space-y-2">
                                  <Skeleton className="h-3 w-3/4 bg-neutral-800" />
                                  <Skeleton className="h-3 w-1/2 bg-neutral-800" />
                                </div>
                              </div>
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] rounded-sm">
                                <div className="flex flex-col items-center gap-2">
                                  <FilmStripLoader />
                                  <span className="text-xs text-amber-300/70">
                                    Generating panel...
                                  </span>
                                </div>
                              </div>
                            </FilmFrameCard>
                          </motion.div>
                        ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </ScrollArea>
          </>
        ) : scenes.length > 0 ? (
          <NoSceneSelectedState />
        ) : (
          <EmptyState onAddScene={() => setIsAddSceneOpen(true)} />
        )}
      </div>

      {/* ─── Analysis Dialog ─── */}
      <AnalysisDialog
        isOpen={isAnalysisOpen}
        onClose={() => {
          setIsAnalysisOpen(false);
          setAnalysisResult(null);
        }}
        analysis={analysisResult}
        isLoading={isAnalysisLoading}
      />
    </div>
  );
}

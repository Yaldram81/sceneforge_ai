'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Palette,
  Paintbrush,
  Download,
  Sparkles,
  Search,
  ImagePlus,
  Trash2,
  X,
  ExternalLink,
  Layers,
  Clapperboard,
  Shirt,
  Car,
  Bug,
  Wand2,
  Eye,
  ChevronDown,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';
import type { ConceptArt } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

// ─── Category config ─────────────────────────────────────────────────
const CATEGORIES = [
  { key: 'set', label: 'Set Design', icon: Clapperboard, color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  { key: 'costume', label: 'Costume', icon: Shirt, color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  { key: 'prop', label: 'Props', icon: Layers, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  { key: 'vehicle', label: 'Vehicles', icon: Car, color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  { key: 'creature', label: 'Creature', icon: Bug, color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]['key'];

const STYLE_PRESETS = [
  { key: 'photorealistic', label: 'Photorealistic', emoji: '📷' },
  { key: 'concept', label: 'Concept Art Style', emoji: '🎨' },
  { key: 'watercolor', label: 'Watercolor', emoji: '🖌️' },
  { key: 'blueprint', label: 'Blueprint', emoji: '📐' },
  { key: 'noir', label: 'Noir', emoji: '🎬' },
] as const;

type StylePresetKey = (typeof STYLE_PRESETS)[number]['key'];

function getCategoryConfig(key: string) {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[0];
}

// ─── Animation variants ──────────────────────────────────────────────
const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
};

// ─── Brush Stroke Loader ─────────────────────────────────────────────
function BrushStrokeLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative">
        <motion.div
          className="h-2 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500"
          initial={{ width: 0 }}
          animate={{ width: [0, 180, 120, 200, 160, 220] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -top-1 h-4 rounded-full bg-gradient-to-r from-amber-400/40 via-rose-400/40 to-purple-400/40 blur-sm"
          initial={{ width: 0 }}
          animate={{ width: [0, 220, 160, 240, 180, 260] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
      <motion.p
        className="text-sm text-muted-foreground"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Paintbrush className="mr-2 inline h-4 w-4" />
        Painting your concept...
      </motion.p>
    </div>
  );
}

// ─── Concept Art Detail Dialog ───────────────────────────────────────
function ConceptDetailDialog({
  concept,
  open,
  onOpenChange,
  onAnalyze,
}: {
  concept: ConceptArt | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAnalyze: (concept: ConceptArt) => void;
}) {
  if (!concept) return null;
  const cat = getCategoryConfig(concept.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border/50 bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-foreground">
            {concept.title}
            <Badge variant="outline" className={cat.color}>
              {cat.label}
            </Badge>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {concept.imageUrl && (
            <div className="overflow-hidden rounded-lg border border-border/30">
              <img
                src={
                  concept.imageUrl.startsWith('data:')
                    ? concept.imageUrl
                    : `data:image/png;base64,${concept.imageUrl}`
                }
                alt={concept.title}
                className="h-auto w-full object-cover"
              />
            </div>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">{concept.description}</p>
          {concept.prompt && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Prompt Used</p>
              <p className="text-xs text-muted-foreground/80">{concept.prompt}</p>
            </div>
          )}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onAnalyze(concept)}>
              <Sparkles className="mr-2 h-4 w-4" />
              Analyze with AI
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const link = document.createElement('a');
                const src = concept.imageUrl.startsWith('data:')
                  ? concept.imageUrl
                  : `data:image/png;base64,${concept.imageUrl}`;
                link.href = src;
                link.download = `${concept.title.replace(/\s+/g, '_')}.png`;
                link.click();
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ──────────────────────────────────────────────────
export default function ConceptArtView() {
  const { currentProject, addConcept, deleteConcept } = useAppStore();
  const { toast } = useToast();

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryKey>('set');
  const [stylePreset, setStylePreset] = useState<StylePresetKey>('concept');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Gallery state
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedConcept, setSelectedConcept] = useState<ConceptArt | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const concepts = currentProject?.concepts ?? [];
  const filteredConcepts =
    filterCategory === 'all' ? concepts : concepts.filter((c) => c.category === filterCategory);

  // ─── Generate concept art ─────────────────────────────────────────
  const handleGenerate = useCallback(async () => {
    if (!description.trim()) {
      toast({ title: 'Description required', description: 'Please describe your concept.', variant: 'destructive' });
      return;
    }
    if (!title.trim()) {
      toast({ title: 'Title required', description: 'Please give your concept a title.', variant: 'destructive' });
      return;
    }
    if (!currentProject) {
      toast({ title: 'No project selected', description: 'Select a project first.', variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const styleMap: Record<StylePresetKey, string> = {
        photorealistic: 'photorealistic, ultra-realistic, 8k photography',
        concept: 'concept art style, painterly, digital painting, artstation',
        watercolor: 'watercolor painting style, soft washes, delicate, artistic',
        blueprint: 'technical blueprint style, line drawing, schematic, architectural',
        noir: 'film noir style, high contrast black and white, dramatic shadows, moody',
      };

      const styleText = styleMap[stylePreset];
      const fullPrompt = `${description.trim()}. ${styleText}`;

      const res = await fetch('/api/ai/generate-concept-art', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: fullPrompt,
          category,
          title: title.trim(),
        }),
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();

      setGeneratedImage(data.image);

      // Auto-save to project
      await addConcept({
        projectId: currentProject.id,
        title: title.trim(),
        description: description.trim(),
        imageUrl: data.image,
        category,
        prompt: fullPrompt,
        order: 0,
      });

      toast({ title: 'Concept art created!', description: `"${title}" has been saved.` });
      setTitle('');
      setDescription('');
      setGeneratedImage(null);
    } catch {
      toast({ title: 'Generation failed', description: 'Could not generate concept art. Please try again.', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  }, [description, title, category, stylePreset, currentProject, addConcept, toast]);

  // ─── Delete concept ───────────────────────────────────────────────
  const handleDelete = useCallback(
    async (id: string) => {
      await deleteConcept(id);
      toast({ title: 'Deleted', description: 'Concept art removed.' });
    },
    [deleteConcept, toast]
  );

  // ─── Analyze with AI (navigate to AI assistant) ───────────────────
  const handleAnalyze = useCallback(
    (concept: ConceptArt) => {
      setDetailOpen(false);
      // For now, just show a toast — integration with AI assistant view
      toast({ title: 'AI Analysis', description: `Analyzing "${concept.title}"... (feature coming soon)` });
    },
    [toast]
  );

  // ─── Empty state ──────────────────────────────────────────────────
  if (!currentProject) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20">
            <Palette className="h-12 w-12 text-amber-400" />
          </div>
        </motion.div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Concept Art Studio</h2>
          <p className="mt-2 text-muted-foreground">Select a project to start creating concept art</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-6">
      {/* ─── Creation Panel ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="overflow-hidden border-border/30 bg-gradient-to-br from-card via-card to-amber-500/5">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20">
                <Wand2 className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Create Concept Art</h2>
                <p className="text-xs text-muted-foreground">Describe your vision and let AI bring it to life</p>
              </div>
            </div>

            {/* Title input */}
            <div className="mb-3">
              <Input
                placeholder="Concept title (e.g. 'Neon City Rooftop')"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-border/40 bg-background/60 text-foreground placeholder:text-muted-foreground/50"
                disabled={isGenerating}
              />
            </div>

            {/* Category tabs */}
            <div className="mb-3">
              <Tabs value={category} onValueChange={(v) => setCategory(v as CategoryKey)}>
                <TabsList className="h-auto flex-wrap gap-1 bg-muted/50 p-1">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <TabsTrigger
                        key={cat.key}
                        value={cat.key}
                        className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:text-foreground"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {cat.label}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>
            </div>

            {/* Description */}
            <div className="mb-3">
              <Textarea
                placeholder="Describe the concept in detail — style, materials, mood, era, colors, scale..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] border-border/40 bg-background/60 text-foreground placeholder:text-muted-foreground/50"
                disabled={isGenerating}
              />
            </div>

            {/* Style presets */}
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Style Preset</p>
              <div className="flex flex-wrap gap-2">
                {STYLE_PRESETS.map((preset) => (
                  <Button
                    key={preset.key}
                    variant={stylePreset === preset.key ? 'default' : 'outline'}
                    size="sm"
                    className={
                      stylePreset === preset.key
                        ? 'bg-amber-600 text-white hover:bg-amber-700'
                        : 'border-border/40 text-muted-foreground hover:text-foreground'
                    }
                    onClick={() => setStylePreset(preset.key)}
                    disabled={isGenerating}
                  >
                    <span className="mr-1">{preset.emoji}</span>
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <div className="flex items-center gap-3">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !description.trim() || !title.trim()}
                className="bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Paintbrush className="mr-2 h-5 w-5" />
                    </motion.div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Generate Concept Art
                  </>
                )}
              </Button>
              {isGenerating && (
                <span className="text-xs text-muted-foreground">This may take 10-30 seconds</span>
              )}
            </div>

            {/* Generating overlay */}
            <AnimatePresence>
              {isGenerating && <BrushStrokeLoader />}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Gallery Section ─────────────────────────────────────── */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <ImagePlus className="h-5 w-5 text-amber-400" />
            <h3 className="text-lg font-semibold text-foreground">
              Concept Gallery
              {filteredConcepts.length > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({filteredConcepts.length})
                </span>
              )}
            </h3>
          </div>

          {/* Filter */}
          {concepts.length > 0 && (
            <div className="max-w-full overflow-x-auto">
              <div className="flex gap-1.5">
              <Button
                variant={filterCategory === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                className={filterCategory === 'all' ? 'bg-amber-500/20 text-amber-400' : 'text-muted-foreground'}
                onClick={() => setFilterCategory('all')}
              >
                All
              </Button>
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat.key}
                  variant={filterCategory === cat.key ? 'secondary' : 'ghost'}
                  size="sm"
                  className={filterCategory === cat.key ? cat.color : 'text-muted-foreground'}
                  onClick={() => setFilterCategory(cat.key)}
                >
                  {cat.label}
                </Button>
              ))}
              </div>
            </div>
          )}
        </div>

        {/* Empty state */}
        {filteredConcepts.length === 0 && !isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-dashed border-border/30 bg-card/50">
              <CardContent className="flex flex-col items-center gap-4 py-16">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/10 to-rose-500/10">
                  <Palette className="h-10 w-10 text-amber-400/50" />
                </div>
                <div className="text-center">
                  <h4 className="text-lg font-medium text-foreground/80">No concept art yet</h4>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Describe your vision above and generate stunning concept art for your production
                  </p>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground/60">
                  <Badge variant="outline" className="border-amber-500/20 text-amber-400/60">Sets</Badge>
                  <Badge variant="outline" className="border-rose-500/20 text-rose-400/60">Costumes</Badge>
                  <Badge variant="outline" className="border-emerald-500/20 text-emerald-400/60">Props</Badge>
                  <Badge variant="outline" className="border-cyan-500/20 text-cyan-400/60">Vehicles</Badge>
                  <Badge variant="outline" className="border-purple-500/20 text-purple-400/60">Creatures</Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Gallery grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredConcepts.map((concept, i) => {
              const cat = getCategoryConfig(concept.category);
              const isHovered = hoveredId === concept.id;

              return (
                <motion.div
                  key={concept.id}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  <Card
                    className="group cursor-pointer overflow-hidden border-border/30 bg-card/80 transition-all duration-300 hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5"
                    onMouseEnter={() => setHoveredId(concept.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => {
                      setSelectedConcept(concept);
                      setDetailOpen(true);
                    }}
                  >
                    {/* Image container */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted/30">
                      {concept.imageUrl ? (
                        <motion.img
                          src={
                            concept.imageUrl.startsWith('data:')
                              ? concept.imageUrl
                              : `data:image/png;base64,${concept.imageUrl}`
                          }
                          alt={concept.title}
                          className="h-full w-full object-cover"
                          animate={{ scale: isHovered ? 1.05 : 1 }}
                          transition={{ duration: 0.4, ease: 'easeOut' }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Palette className="h-12 w-12 text-muted-foreground/20" />
                        </div>
                      )}

                      {/* Hover overlay */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4"
                          >
                            <p className="mb-2 line-clamp-2 text-xs text-white/80">
                              {concept.description}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-7 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedConcept(concept);
                                  setDetailOpen(true);
                                }}
                              >
                                <Eye className="mr-1 h-3 w-3" />
                                Details
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-7 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const link = document.createElement('a');
                                  const src = concept.imageUrl.startsWith('data:')
                                    ? concept.imageUrl
                                    : `data:image/png;base64,${concept.imageUrl}`;
                                  link.href = src;
                                  link.download = `${concept.title.replace(/\s+/g, '_')}.png`;
                                  link.click();
                                }}
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-7 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAnalyze(concept);
                                }}
                              >
                                <Sparkles className="h-3 w-3" />
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Category badge */}
                      <div className="absolute left-3 top-3">
                        <Badge variant="outline" className={`${cat.color} backdrop-blur-sm`}>
                          {cat.label}
                        </Badge>
                      </div>
                    </div>

                    {/* Card info */}
                    <CardContent className="p-4">
                      <h4 className="truncate text-sm font-semibold text-foreground">
                        {concept.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {concept.description || 'No description'}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground/60">
                          {new Date(concept.createdAt).toLocaleDateString()}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground/50 hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(concept.id);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* ─── Detail Dialog ───────────────────────────────────────── */}
      <ConceptDetailDialog
        concept={selectedConcept}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onAnalyze={handleAnalyze}
      />
    </div>
  );
}

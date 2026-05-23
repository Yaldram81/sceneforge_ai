'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Sparkles,
  ImagePlus,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  Loader2,
  Users,
  BookOpen,
  Brain,
  Eye,
  RotateCcw,
  X,
  Check,
  Crown,
  Shield,
  Heart,
  Ghost,
  Wand2,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import type { Character } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

// ─── Role configuration ──────────────────────────────────────────────
const ROLES = ['Protagonist', 'Antagonist', 'Supporting', 'Minor', 'Extra'] as const;
type CharacterRole = (typeof ROLES)[number];

const ROLE_CONFIG: Record<
  CharacterRole,
  { color: string; bgClass: string; textClass: string; icon: React.ReactNode }
> = {
  Protagonist: {
    color: 'amber',
    bgClass: 'bg-amber-500/20',
    textClass: 'text-amber-400',
    icon: <Crown className="size-3.5" />,
  },
  Antagonist: {
    color: 'rose',
    bgClass: 'bg-rose-500/20',
    textClass: 'text-rose-400',
    icon: <Shield className="size-3.5" />,
  },
  Supporting: {
    color: 'emerald',
    bgClass: 'bg-emerald-500/20',
    textClass: 'text-emerald-400',
    icon: <Heart className="size-3.5" />,
  },
  Minor: {
    color: 'gray',
    bgClass: 'bg-gray-500/20',
    textClass: 'text-gray-400',
    icon: <Ghost className="size-3.5" />,
  },
  Extra: {
    color: 'gray',
    bgClass: 'bg-gray-500/15',
    textClass: 'text-gray-500',
    icon: <User className="size-3.5" />,
  },
};

// ─── Animation variants ──────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
};

// ─── Main Component ──────────────────────────────────────────────────
export default function CharactersView() {
  const { currentProject, addCharacter, updateCharacter, deleteCharacter } =
    useAppStore();
  const { toast } = useToast();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [role, setRole] = useState<string>('');
  const [isGeneratingBible, setIsGeneratingBible] = useState(false);
  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);

  // Generated data (before saving)
  const [generatedData, setGeneratedData] = useState<{
    backstory: string;
    personality: string;
    appearance: string;
  } | null>(null);
  const [portraitB64, setPortraitB64] = useState<string>('');

  // Detail dialog
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Character>>({});
  const [isRegeneratingPortrait, setIsRegeneratingPortrait] = useState(false);

  // Collapsible sections
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  // Deleting state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const characters = currentProject?.characters ?? [];

  // ─── Generate Character Bible ─────────────────────────────────────
  const handleGenerateBible = useCallback(async () => {
    if (!name.trim()) {
      toast({ title: 'Name required', description: 'Please enter a character name first.', variant: 'destructive' });
      return;
    }

    setIsGeneratingBible(true);
    try {
      const res = await fetch('/api/ai/generate-character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), genre: currentProject?.genre }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate character bible');
      }

      const data = await res.json();
      setGeneratedData({
        backstory: data.backstory || '',
        personality: data.personality || '',
        appearance: data.appearance || '',
      });

      // Auto-set role if generated
      if (data.role && !role) {
        const matchedRole = ROLES.find((r) => r.toLowerCase() === data.role?.toLowerCase());
        if (matchedRole) setRole(matchedRole);
      }

      toast({ title: 'Character Bible Generated', description: `${name}'s backstory, personality, and appearance have been created.` });
    } catch (error) {
      console.error('Generate bible error:', error);
      toast({ title: 'Generation Failed', description: error instanceof Error ? error.message : 'Could not generate character bible.', variant: 'destructive' });
    } finally {
      setIsGeneratingBible(false);
    }
  }, [name, description, currentProject?.genre, role, toast]);

  // ─── Generate Portrait ────────────────────────────────────────────
  const handleGeneratePortrait = useCallback(async () => {
    const appearanceText = generatedData?.appearance || description.trim();
    if (!appearanceText) {
      toast({ title: 'Appearance required', description: 'Generate a character bible first or provide a description with appearance details.', variant: 'destructive' });
      return;
    }

    setIsGeneratingPortrait(true);
    try {
      const res = await fetch('/api/ai/generate-portrait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appearance: appearanceText, name: name.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate portrait');
      }

      const data = await res.json();
      setPortraitB64(data.image);

      toast({ title: 'Portrait Generated', description: `${name}'s character portrait is ready.` });
    } catch (error) {
      console.error('Generate portrait error:', error);
      toast({ title: 'Portrait Generation Failed', description: error instanceof Error ? error.message : 'Could not generate portrait.', variant: 'destructive' });
    } finally {
      setIsGeneratingPortrait(false);
    }
  }, [generatedData?.appearance, description, name, toast]);

  // ─── Save Character ───────────────────────────────────────────────
  const handleSaveCharacter = useCallback(async () => {
    if (!currentProject || !name.trim()) return;

    try {
      await addCharacter({
        projectId: currentProject.id,
        name: name.trim(),
        role: role || 'Supporting',
        description: description.trim(),
        backstory: generatedData?.backstory || '',
        personality: generatedData?.personality || '',
        appearance: generatedData?.appearance || '',
        portraitB64: portraitB64,
        order: characters.length,
      });

      // Reset form
      setName('');
      setDescription('');
      setRole('');
      setGeneratedData(null);
      setPortraitB64('');

      toast({ title: 'Character Saved', description: `${name} has been added to the project.` });
    } catch (error) {
      console.error('Save character error:', error);
      toast({ title: 'Save Failed', description: 'Could not save the character. Please try again.', variant: 'destructive' });
    }
  }, [currentProject, name, role, description, generatedData, portraitB64, characters.length, addCharacter, toast]);

  // ─── Delete Character ─────────────────────────────────────────────
  const handleDeleteCharacter = useCallback(
    async (id: string, charName: string) => {
      setDeletingId(id);
      try {
        await deleteCharacter(id);
        if (selectedCharacter?.id === id) {
          setIsDetailOpen(false);
          setSelectedCharacter(null);
        }
        toast({ title: 'Character Deleted', description: `${charName} has been removed from the project.` });
      } catch (error) {
        console.error('Delete character error:', error);
        toast({ title: 'Delete Failed', description: 'Could not delete the character.', variant: 'destructive' });
      } finally {
        setDeletingId(null);
      }
    },
    [deleteCharacter, selectedCharacter?.id, toast]
  );

  // ─── Open detail dialog ───────────────────────────────────────────
  const openDetail = useCallback((character: Character) => {
    setSelectedCharacter(character);
    setEditData({});
    setIsEditing(false);
    setIsDetailOpen(true);
  }, []);

  // ─── Save edits ───────────────────────────────────────────────────
  const handleSaveEdits = useCallback(async () => {
    if (!selectedCharacter) return;
    try {
      await updateCharacter(selectedCharacter.id, editData);
      setSelectedCharacter((prev) => (prev ? { ...prev, ...editData } : prev));
      setIsEditing(false);
      setEditData({});
      toast({ title: 'Character Updated', description: `${editData.name || selectedCharacter.name} has been updated.` });
    } catch (error) {
      console.error('Update character error:', error);
      toast({ title: 'Update Failed', description: 'Could not update the character.', variant: 'destructive' });
    }
  }, [selectedCharacter, editData, updateCharacter, toast]);

  // ─── Regenerate portrait ──────────────────────────────────────────
  const handleRegeneratePortrait = useCallback(async () => {
    if (!selectedCharacter) return;
    const appearanceText = editData.appearance || selectedCharacter.appearance;
    if (!appearanceText) {
      toast({ title: 'No appearance data', description: 'Add appearance details before generating a portrait.', variant: 'destructive' });
      return;
    }

    setIsRegeneratingPortrait(true);
    try {
      const res = await fetch('/api/ai/generate-portrait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appearance: appearanceText, name: selectedCharacter.name }),
      });

      if (!res.ok) throw new Error('Failed to generate portrait');

      const data = await res.json();
      await updateCharacter(selectedCharacter.id, { portraitB64: data.image });
      setSelectedCharacter((prev) => (prev ? { ...prev, portraitB64: data.image } : prev));
      toast({ title: 'Portrait Regenerated', description: `${selectedCharacter.name}'s portrait has been updated.` });
    } catch (error) {
      console.error('Regenerate portrait error:', error);
      toast({ title: 'Portrait Generation Failed', description: 'Could not regenerate the portrait.', variant: 'destructive' });
    } finally {
      setIsRegeneratingPortrait(false);
    }
  }, [selectedCharacter, editData.appearance, updateCharacter, toast]);

  // ─── Toggle card expansion ────────────────────────────────────────
  const toggleExpanded = useCallback((id: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const getRoleConfig = (roleStr: string) => {
    const match = ROLES.find((r) => r.toLowerCase() === roleStr?.toLowerCase());
    return ROLE_CONFIG[match || 'Supporting'];
  };

  // ─── Empty state when no project ──────────────────────────────────
  if (!currentProject) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 p-8">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20">
            <Users className="h-12 w-12 text-amber-400" />
          </div>
        </motion.div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Character Bible</h2>
          <p className="mt-2 text-muted-foreground">Select a project to start creating character profiles</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-6">
      {/* ─── Creation Panel ──────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="overflow-hidden border-border/30 bg-gradient-to-br from-card via-card to-amber-500/5">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20">
                <Wand2 className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Create Character</h2>
                <p className="text-xs text-muted-foreground">Describe your character and let AI generate their full bible</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Name */}
              <div className="space-y-2">
                <Label className="text-foreground">Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Character name..."
                  className="border-border/40 bg-background/60 text-foreground placeholder:text-muted-foreground/50"
                  disabled={isGeneratingBible}
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label className="text-foreground">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="w-full border-border/40 bg-background/60 text-foreground">
                    <SelectValue placeholder="Select role..." />
                  </SelectTrigger>
                  <SelectContent className="border-border/50 bg-card">
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r} className="text-foreground focus:bg-muted focus:text-foreground">
                        <span className="flex items-center gap-2">
                          {ROLE_CONFIG[r].icon}
                          {r}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Description - spans full width */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-foreground">Brief Description / Notes</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the character briefly — their role in the story, key traits, or any notes..."
                  className="min-h-[60px] resize-none border-border/40 bg-background/60 text-foreground placeholder:text-muted-foreground/50"
                  disabled={isGeneratingBible}
                />
              </div>
            </div>

            {/* Generated Data Preview */}
            <AnimatePresence>
              {generatedData && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 overflow-hidden">
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                    <h3 className="mb-3 text-sm font-medium text-amber-400">Generated Character Bible</h3>
                    <div className="grid gap-2 text-sm">
                      {generatedData.backstory && (
                        <div>
                          <span className="font-medium text-foreground">Backstory:</span>{' '}
                          <span className="text-muted-foreground line-clamp-2">{generatedData.backstory}</span>
                        </div>
                      )}
                      {generatedData.personality && (
                        <div>
                          <span className="font-medium text-foreground">Personality:</span>{' '}
                          <span className="text-muted-foreground line-clamp-2">{generatedData.personality}</span>
                        </div>
                      )}
                      {generatedData.appearance && (
                        <div>
                          <span className="font-medium text-foreground">Appearance:</span>{' '}
                          <span className="text-muted-foreground line-clamp-2">{generatedData.appearance}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Portrait Preview */}
            <AnimatePresence>
              {portraitB64 && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="mt-4">
                  <div className="inline-flex items-start gap-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                    <img
                      src={`data:image/png;base64,${portraitB64}`}
                      alt="Character portrait preview"
                      className="h-32 w-24 rounded-lg object-cover shadow-lg"
                    />
                    <div className="flex flex-col justify-center">
                      <p className="text-sm font-medium text-amber-400">Portrait Generated</p>
                      <p className="text-xs text-muted-foreground">Will be saved with the character</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                onClick={handleGenerateBible}
                disabled={isGeneratingBible || !name.trim()}
                className="bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700"
              >
                {isGeneratingBible ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="mr-2">
                    <BookOpen className="h-4 w-4" />
                  </motion.div>
                ) : (
                  <BookOpen className="mr-2 h-4 w-4" />
                )}
                {isGeneratingBible ? 'Generating Bible...' : 'Generate Character Bible'}
              </Button>

              <Button
                onClick={handleGeneratePortrait}
                disabled={isGeneratingPortrait || (!generatedData?.appearance && !description.trim())}
                variant="outline"
                className="border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300"
              >
                {isGeneratingPortrait ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="mr-2 h-4 w-4" />
                )}
                {isGeneratingPortrait ? 'Generating Portrait...' : 'Generate Portrait'}
              </Button>

              {(generatedData || portraitB64 || (name.trim() && role)) && (
                <Button onClick={handleSaveCharacter} className="bg-emerald-600 text-white hover:bg-emerald-500">
                  <Check className="mr-2 h-4 w-4" />
                  Save Character
                </Button>
              )}

              {(generatedData || portraitB64) && (
                <Button variant="ghost" onClick={() => { setGeneratedData(null); setPortraitB64(''); }} className="text-muted-foreground hover:text-foreground">
                  <X className="mr-2 h-4 w-4" />
                  Clear Generated
                </Button>
              )}
            </div>

            {isGeneratingBible && (
              <p className="mt-3 text-xs text-muted-foreground">This may take 10-30 seconds...</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Character Gallery ───────────────────────────────────── */}
      <div>
        <div className="mb-4 flex items-center gap-3">
          <Users className="h-5 w-5 text-amber-400" />
          <h3 className="text-lg font-semibold text-foreground">
            Characters
            {characters.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">({characters.length})</span>
            )}
          </h3>
        </div>

        {/* Empty state */}
        {characters.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <Card className="border-dashed border-border/30 bg-card/50">
              <CardContent className="flex flex-col items-center gap-4 py-16">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/10 to-rose-500/10">
                  <User className="h-10 w-10 text-amber-400/50" />
                </div>
                <div className="text-center">
                  <h4 className="text-lg font-medium text-foreground/80">No characters yet</h4>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">Create your first character above and let AI generate their full profile</p>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground/60">
                  <Badge variant="outline" className="border-amber-500/20 text-amber-400/60">Protagonist</Badge>
                  <Badge variant="outline" className="border-rose-500/20 text-rose-400/60">Antagonist</Badge>
                  <Badge variant="outline" className="border-emerald-500/20 text-emerald-400/60">Supporting</Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Gallery grid */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {characters.map((character) => {
              const roleConfig = getRoleConfig(character.role);
              const isExpanded = expandedCards.has(character.id);
              const isDeleting = deletingId === character.id;

              return (
                <motion.div
                  key={character.id}
                  variants={cardVariants}
                  layout
                  whileHover={{ scale: 1.02 }}
                  className="group cursor-pointer"
                  onClick={() => openDetail(character)}
                >
                  <Card className="group relative overflow-hidden border-border/30 bg-card/80 p-0 transition-all duration-300 hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5">
                    {/* Gradient border glow on hover */}
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-amber-500/0 via-transparent to-rose-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <CardContent className="relative p-4">
                      {/* Top: Portrait + Name/Role */}
                      <div className="flex gap-3">
                        {/* Portrait */}
                        <div className="flex-shrink-0">
                          {character.portraitB64 ? (
                            <img
                              src={`data:image/png;base64,${character.portraitB64}`}
                              alt={character.name}
                              className="h-20 w-20 rounded-lg object-cover shadow-md ring-1 ring-border/30"
                            />
                          ) : (
                            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-muted/30 ring-1 ring-border/30">
                              <User className="h-8 w-8 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>

                        {/* Name & Role */}
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-lg font-bold text-foreground">{character.name}</h3>
                          <Badge variant="outline" className={`mt-1 ${roleConfig.bgClass} ${roleConfig.textClass} border-0 gap-1`}>
                            {roleConfig.icon}
                            {character.role || 'Supporting'}
                          </Badge>
                          {character.description && (
                            <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{character.description}</p>
                          )}
                        </div>
                      </div>

                      {/* Expandable Sections */}
                      <Collapsible open={isExpanded} onOpenChange={() => toggleExpanded(character.id)} className="mt-3">
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-between text-muted-foreground hover:text-foreground"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-xs">{isExpanded ? 'Hide' : 'Show'} Details</span>
                            {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="mt-2 space-y-2">
                            {character.backstory && (
                              <div className="rounded-md bg-muted/30 p-2.5">
                                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-amber-400">
                                  <BookOpen className="size-3" />
                                  Backstory
                                </div>
                                <p className="line-clamp-3 text-xs text-muted-foreground">{character.backstory}</p>
                              </div>
                            )}
                            {character.personality && (
                              <div className="rounded-md bg-muted/30 p-2.5">
                                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                                  <Brain className="size-3" />
                                  Personality
                                </div>
                                <p className="line-clamp-3 text-xs text-muted-foreground">{character.personality}</p>
                              </div>
                            )}
                            {character.appearance && (
                              <div className="rounded-md bg-muted/30 p-2.5">
                                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-rose-400">
                                  <Eye className="size-3" />
                                  Appearance
                                </div>
                                <p className="line-clamp-3 text-xs text-muted-foreground">{character.appearance}</p>
                              </div>
                            )}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      {/* Action Buttons */}
                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 gap-1 text-xs text-muted-foreground hover:text-amber-400"
                          onClick={(e) => { e.stopPropagation(); openDetail(character); }}
                        >
                          <Pencil className="size-3" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 gap-1 text-xs text-muted-foreground hover:text-rose-400"
                          disabled={isDeleting}
                          onClick={(e) => { e.stopPropagation(); handleDeleteCharacter(character.id, character.name); }}
                        >
                          {isDeleting ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                          Delete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ─── Detail Dialog ───────────────────────────────────────── */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-border/50 bg-card/95 backdrop-blur-xl sm:max-w-2xl">
          {selectedCharacter && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 text-foreground">
                  {isEditing ? (
                    <Input
                      value={editData.name ?? selectedCharacter.name}
                      onChange={(e) => setEditData((prev) => ({ ...prev, name: e.target.value }))}
                      className="max-w-xs border-border/40 bg-background/60 text-foreground"
                    />
                  ) : (
                    <span className="text-xl">{editData.name || selectedCharacter.name}</span>
                  )}
                  <Badge variant="outline" className={`${getRoleConfig(selectedCharacter.role).bgClass} ${getRoleConfig(selectedCharacter.role).textClass} border-0 gap-1`}>
                    {getRoleConfig(selectedCharacter.role).icon}
                    {selectedCharacter.role || 'Supporting'}
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {isEditing ? 'Edit character details below' : 'Character details and profile'}
                </DialogDescription>
              </DialogHeader>

              {/* Portrait Section */}
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="flex-shrink-0">
                  {selectedCharacter.portraitB64 ? (
                    <img
                      src={`data:image/png;base64,${selectedCharacter.portraitB64}`}
                      alt={selectedCharacter.name}
                      className="h-48 w-36 rounded-xl object-cover shadow-xl ring-1 ring-border/30"
                    />
                  ) : (
                    <div className="flex h-48 w-36 items-center justify-center rounded-xl bg-muted/30 ring-1 ring-border/30">
                      <User className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  {isEditing && (
                    <div className="space-y-2">
                      <Label className="text-foreground">Role</Label>
                      <Select value={editData.role ?? selectedCharacter.role} onValueChange={(val) => setEditData((prev) => ({ ...prev, role: val }))}>
                        <SelectTrigger className="border-border/40 bg-background/60 text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-border/50 bg-card">
                          {ROLES.map((r) => (
                            <SelectItem key={r} value={r} className="text-foreground focus:bg-muted">{r}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300"
                    disabled={isRegeneratingPortrait}
                    onClick={handleRegeneratePortrait}
                  >
                    {isRegeneratingPortrait ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RotateCcw className="mr-2 h-4 w-4" />}
                    {isRegeneratingPortrait ? 'Regenerating...' : 'Regenerate Portrait'}
                  </Button>
                </div>
              </div>

              <Separator className="bg-border/30" />

              {/* Description */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Description
                </Label>
                {isEditing ? (
                  <Textarea
                    value={editData.description ?? selectedCharacter.description}
                    onChange={(e) => setEditData((prev) => ({ ...prev, description: e.target.value }))}
                    className="min-h-[60px] border-border/40 bg-background/60 text-foreground"
                  />
                ) : (
                  <p className="rounded-md bg-muted/30 p-3 text-sm text-muted-foreground">
                    {selectedCharacter.description || <span className="italic text-muted-foreground/50">No description</span>}
                  </p>
                )}
              </div>

              {/* Backstory */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                  Backstory
                </Label>
                {isEditing ? (
                  <Textarea
                    value={editData.backstory ?? selectedCharacter.backstory}
                    onChange={(e) => setEditData((prev) => ({ ...prev, backstory: e.target.value }))}
                    className="min-h-[100px] border-border/40 bg-background/60 text-foreground"
                  />
                ) : (
                  <p className="whitespace-pre-wrap rounded-md bg-muted/30 p-3 text-sm leading-relaxed text-muted-foreground">
                    {selectedCharacter.backstory || <span className="italic text-muted-foreground/50">No backstory yet — generate a character bible to add one</span>}
                  </p>
                )}
              </div>

              {/* Personality */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <Brain className="h-3.5 w-3.5 text-emerald-400" />
                  Personality
                </Label>
                {isEditing ? (
                  <Textarea
                    value={editData.personality ?? selectedCharacter.personality}
                    onChange={(e) => setEditData((prev) => ({ ...prev, personality: e.target.value }))}
                    className="min-h-[100px] border-border/40 bg-background/60 text-foreground"
                  />
                ) : (
                  <p className="whitespace-pre-wrap rounded-md bg-muted/30 p-3 text-sm leading-relaxed text-muted-foreground">
                    {selectedCharacter.personality || <span className="italic text-muted-foreground/50">No personality profile yet</span>}
                  </p>
                )}
              </div>

              {/* Appearance */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <Eye className="h-3.5 w-3.5 text-rose-400" />
                  Appearance
                </Label>
                {isEditing ? (
                  <Textarea
                    value={editData.appearance ?? selectedCharacter.appearance}
                    onChange={(e) => setEditData((prev) => ({ ...prev, appearance: e.target.value }))}
                    className="min-h-[100px] border-border/40 bg-background/60 text-foreground"
                  />
                ) : (
                  <p className="whitespace-pre-wrap rounded-md bg-muted/30 p-3 text-sm leading-relaxed text-muted-foreground">
                    {selectedCharacter.appearance || <span className="italic text-muted-foreground/50">No appearance description yet</span>}
                  </p>
                )}
              </div>

              {/* Dialog Actions */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="ghost"
                  className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  onClick={() => { handleDeleteCharacter(selectedCharacter.id, selectedCharacter.name); setIsDetailOpen(false); }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>

                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button variant="ghost" onClick={() => { setIsEditing(false); setEditData({}); }} className="text-muted-foreground hover:text-foreground">
                        Cancel
                      </Button>
                      <Button onClick={handleSaveEdits} className="bg-emerald-600 text-white hover:bg-emerald-500">
                        <Check className="mr-2 h-4 w-4" />
                        Save Changes
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => { setEditData({}); setIsEditing(true); }} className="bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700">
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Search,
  Save,
  Trash2,
  ExternalLink,
  Compass,
  Globe,
  ImagePlus,
  Building2,
  TreePine,
  Waves,
  Mountain,
  Sparkles,
  Loader2,
  CheckCircle2,
  Map,
  ChevronDown,
  FileText,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store';
import type { AISearchResult, LocationRef } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

// ─── Example prompts ─────────────────────────────────────────────────
const EXAMPLE_PROMPTS = [
  { label: 'Desert landscape with mesas', icon: Mountain },
  { label: 'Gothic European cathedral', icon: Building2 },
  { label: 'Modern glass skyscraper', icon: Building2 },
  { label: 'Tropical island beach', icon: Waves },
];

// ─── Search result card ──────────────────────────────────────────────
function LocationResultCard({
  location,
  index,
  onSave,
  onGenerateImage,
  isSaving,
  isGeneratingImage,
  saved,
}: {
  location: AISearchResult;
  index: number;
  onSave: (loc: AISearchResult) => void;
  onGenerateImage: (loc: AISearchResult) => void;
  isSaving: boolean;
  isGeneratingImage: boolean;
  saved: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Card className="overflow-hidden border-border/30 bg-card/80 transition-all duration-300 hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5">
        <CardContent className="p-5">
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/20 to-rose-500/20">
              <MapPin className="h-5 w-5 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-semibold text-foreground">{location.name}</h4>
              {location.sourceUrl && (
                <a
                  href={location.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-amber-400/70 hover:text-amber-400"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="h-3 w-3" />
                  Source
                </a>
              )}
            </div>
          </div>

          {/* AI description */}
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            {location.description}
          </p>

          {/* Search snippet */}
          {location.searchResults && (
            <div className="mb-4 rounded-lg bg-muted/40 p-3">
              <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">
                Web Search Summary
              </p>
              <p className="text-xs text-muted-foreground/80">{location.searchResults}</p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              className={
                saved
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700'
              }
              onClick={() => onSave(location)}
              disabled={isSaving || saved}
            >
              {saved ? (
                <>
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  Saved
                </>
              ) : isSaving ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-1.5 h-3.5 w-3.5" />
                  Save to Project
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-border/40 text-muted-foreground hover:text-foreground"
              onClick={() => onGenerateImage(location)}
              disabled={isGeneratingImage}
            >
              {isGeneratingImage ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <ImagePlus className="mr-1.5 h-3.5 w-3.5" />
                  Generate Reference Image
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Saved location card ─────────────────────────────────────────────
function SavedLocationCard({
  location,
  onDelete,
  onUpdateNotes,
}: {
  location: LocationRef;
  onDelete: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [notes, setNotes] = useState(location.notes);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      layout
    >
      <Card className="border-border/30 bg-card/80 transition-all duration-200 hover:border-amber-500/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15">
              <MapPin className="h-4 w-4 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <h5 className="text-sm font-semibold text-foreground">{location.name}</h5>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {location.description}
              </p>

              {/* Reference image */}
              {location.imageUrl && (
                <div className="mt-2 overflow-hidden rounded-md border border-border/20">
                  <img
                    src={
                      location.imageUrl.startsWith('data:')
                        ? location.imageUrl
                        : `data:image/png;base64,${location.imageUrl}`
                    }
                    alt={location.name}
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}

              {/* Notes */}
              <div className="mt-2">
                {isEditing ? (
                  <div className="flex gap-2">
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add notes about this location..."
                      className="min-h-[60px] border-border/40 bg-background/60 text-xs text-foreground"
                      autoFocus
                    />
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-emerald-400"
                        onClick={() => {
                          onUpdateNotes(location.id, notes);
                          setIsEditing(false);
                        }}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-muted-foreground"
                        onClick={() => {
                          setNotes(location.notes);
                          setIsEditing(false);
                        }}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer rounded-md bg-muted/30 px-2 py-1 text-xs text-muted-foreground hover:bg-muted/50"
                    onClick={() => setIsEditing(true)}
                  >
                    {location.notes ? (
                      <span>{location.notes}</span>
                    ) : (
                      <span className="italic">Click to add notes...</span>
                    )}
                  </div>
                )}
              </div>

              {/* Search data snippet */}
              {location.searchData && (
                <p className="mt-1 line-clamp-1 text-[10px] text-muted-foreground/50">
                  {location.searchData}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 shrink-0 p-0 text-muted-foreground/50 hover:text-destructive"
              onClick={() => onDelete(location.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Loading skeleton ────────────────────────────────────────────────
function SearchSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/30 bg-card/80">
          <CardContent className="p-5">
            <div className="mb-3 flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="mb-2 h-5 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
            <Skeleton className="mb-2 h-4 w-full" />
            <Skeleton className="mb-2 h-4 w-5/6" />
            <Skeleton className="mb-4 h-20 w-full rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-28 rounded-md" />
              <Skeleton className="h-8 w-36 rounded-md" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────
export default function LocationScoutView() {
  const { currentProject, addLocation, updateLocation, deleteLocation } = useAppStore();
  const { toast } = useToast();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<AISearchResult[]>([]);

  // Track saving/generating states per location name
  const [savingLocations, setSavingLocations] = useState<Set<string>>(new Set());
  const [generatingImages, setGeneratingImages] = useState<Set<string>>(new Set());
  const [savedLocationNames, setSavedLocationNames] = useState<Set<string>>(new Set());

  const savedLocations = currentProject?.locations ?? [];

  // ─── Search locations ────────────────────────────────────────────
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      toast({ title: 'Enter a description', description: 'Describe the location you need.', variant: 'destructive' });
      return;
    }

    setIsSearching(true);
    setSearchResults([]);

    try {
      const res = await fetch('/api/ai/search-locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: searchQuery.trim() }),
      });

      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setSearchResults(data.locations ?? []);

      // Mark already-saved locations
      const saved = new Set<string>();
      for (const loc of data.locations ?? []) {
        if (savedLocations.some((s) => s.name === loc.name)) {
          saved.add(loc.name);
        }
      }
      setSavedLocationNames(saved);
    } catch {
      toast({ title: 'Search failed', description: 'Could not search for locations. Please try again.', variant: 'destructive' });
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, savedLocations, toast]);

  // ─── Save location ───────────────────────────────────────────────
  const handleSave = useCallback(
    async (loc: AISearchResult) => {
      if (!currentProject) {
        toast({ title: 'No project selected', description: 'Select a project first.', variant: 'destructive' });
        return;
      }

      setSavingLocations((prev) => new Set(prev).add(loc.name));

      try {
        await addLocation({
          projectId: currentProject.id,
          name: loc.name,
          description: loc.description,
          imageUrl: '',
          searchData: loc.searchResults,
          notes: '',
          order: 0,
        });

        setSavedLocationNames((prev) => new Set(prev).add(loc.name));
        toast({ title: 'Location saved!', description: `"${loc.name}" added to project.` });
      } catch {
        toast({ title: 'Save failed', description: 'Could not save location.', variant: 'destructive' });
      } finally {
        setSavingLocations((prev) => {
          const next = new Set(prev);
          next.delete(loc.name);
          return next;
        });
      }
    },
    [currentProject, addLocation, toast]
  );

  // ─── Generate reference image ────────────────────────────────────
  const handleGenerateImage = useCallback(
    async (loc: AISearchResult) => {
      if (!currentProject) return;

      setGeneratingImages((prev) => new Set(prev).add(loc.name));

      try {
        const res = await fetch('/api/ai/generate-concept-art', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            description: `Cinematic location photograph of ${loc.name}. ${loc.description}. Realistic filming location reference, dramatic lighting, wide angle, production reference photo`,
            category: 'set',
            title: loc.name,
          }),
        });

        if (!res.ok) throw new Error('Image generation failed');
        const data = await res.json();

        // Save as a new location or update existing
        const existing = savedLocations.find((s) => s.name === loc.name);
        if (existing) {
          await updateLocation(existing.id, { imageUrl: data.image });
        } else {
          await addLocation({
            projectId: currentProject.id,
            name: loc.name,
            description: loc.description,
            imageUrl: data.image,
            searchData: loc.searchResults,
            notes: '',
            order: 0,
          });
          setSavedLocationNames((prev) => new Set(prev).add(loc.name));
        }

        toast({ title: 'Reference image generated!', description: `Visual reference for "${loc.name}" created.` });
      } catch {
        toast({ title: 'Image generation failed', description: 'Could not generate reference image.', variant: 'destructive' });
      } finally {
        setGeneratingImages((prev) => {
          const next = new Set(prev);
          next.delete(loc.name);
          return next;
        });
      }
    },
    [currentProject, savedLocations, addLocation, updateLocation, toast]
  );

  // ─── Delete saved location ───────────────────────────────────────
  const handleDeleteSaved = useCallback(
    async (id: string) => {
      await deleteLocation(id);
      toast({ title: 'Removed', description: 'Location removed from project.' });
    },
    [deleteLocation, toast]
  );

  // ─── Update notes ────────────────────────────────────────────────
  const handleUpdateNotes = useCallback(
    async (id: string, notes: string) => {
      await updateLocation(id, { notes });
      toast({ title: 'Notes updated' });
    },
    [updateLocation, toast]
  );

  // ─── Empty state (no project) ────────────────────────────────────
  if (!currentProject) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20">
            <Compass className="h-12 w-12 text-amber-400" />
          </div>
        </motion.div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Location Scout</h2>
          <p className="mt-2 text-muted-foreground">Select a project to start scouting locations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-6">
      {/* ─── Search Bar ──────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="overflow-hidden border-border/30 bg-gradient-to-br from-card via-card to-amber-500/5">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20">
                <Compass className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Location Scout</h2>
                <p className="text-xs text-muted-foreground">
                  Find real-world filming locations for your production
                </p>
              </div>
            </div>

            {/* Search input */}
            <div className="mb-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                <Input
                  placeholder="Describe the location you need — e.g. 'abandoned industrial warehouse with tall ceilings'"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-border/40 bg-background/60 pl-10 text-foreground placeholder:text-muted-foreground/50"
                  disabled={isSearching}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={isSearching || !searchQuery.trim()}
                className="bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Globe className="mr-2 h-4 w-4" />
                    Search Locations
                  </>
                )}
              </Button>
            </div>

            {/* Example prompts */}
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground/60">Try:</span>
              {EXAMPLE_PROMPTS.map((prompt) => {
                const Icon = prompt.icon;
                return (
                  <Button
                    key={prompt.label}
                    variant="outline"
                    size="sm"
                    className="h-7 border-border/30 text-xs text-muted-foreground/70 hover:text-foreground"
                    onClick={() => setSearchQuery(prompt.label)}
                    disabled={isSearching}
                  >
                    <Icon className="mr-1 h-3 w-3" />
                    {prompt.label}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Search Results ───────────────────────────────────────── */}
      <div>
        <AnimatePresence mode="wait">
          {isSearching && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SearchSkeleton />
            </motion.div>
          )}

          {!isSearching && searchResults.length > 0 && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="mb-4 flex items-center gap-3">
                <Map className="h-5 w-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-foreground">
                  Search Results
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    ({searchResults.length} locations found)
                  </span>
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {searchResults.map((loc, i) => (
                  <LocationResultCard
                    key={loc.name}
                    location={loc}
                    index={i}
                    onSave={handleSave}
                    onGenerateImage={handleGenerateImage}
                    isSaving={savingLocations.has(loc.name)}
                    isGeneratingImage={generatingImages.has(loc.name)}
                    saved={savedLocationNames.has(loc.name)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {!isSearching && searchResults.length === 0 && savedLocations.length === 0 && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <Card className="border-dashed border-border/30 bg-card/50">
                <CardContent className="flex flex-col items-center gap-4 py-16">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/10 to-rose-500/10">
                    <Globe className="h-10 w-10 text-amber-400/50" />
                  </div>
                  <div className="text-center">
                    <h4 className="text-lg font-medium text-foreground/80">No locations scouted yet</h4>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Describe the type of location you need and AI will find real-world filming spots
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ─── Saved Locations ──────────────────────────────────────── */}
      {savedLocations.length > 0 && (
        <div>
          <div className="mt-6" />
          <div className="mb-4 flex items-center gap-3">
            <MapPin className="h-5 w-5 text-emerald-400" />
            <h3 className="text-lg font-semibold text-foreground">
              Saved Locations
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({savedLocations.length})
              </span>
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <AnimatePresence>
              {savedLocations.map((loc) => (
                <SavedLocationCard
                  key={loc.id}
                  location={loc}
                  onDelete={handleDeleteSaved}
                  onUpdateNotes={handleUpdateNotes}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

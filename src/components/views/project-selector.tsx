'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  Plus,
  Trash2,
  Film,
  Calendar,
  Clapperboard,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { Project } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const GENRES = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Sci-Fi',
  'Thriller',
  'Romance',
  'Fantasy',
  'Documentary',
  'Animation',
  'Mystery',
  'Western',
];

const genreColors: Record<string, string> = {
  Action: 'bg-red-500/15 text-red-400 border-red-500/20',
  Comedy: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
  Drama: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  Horror: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  'Sci-Fi': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  Thriller: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  Romance: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
  Fantasy: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  Documentary: 'bg-teal-500/15 text-teal-400 border-teal-500/20',
  Animation: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  Mystery: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
  Western: 'bg-amber-700/15 text-amber-600 border-amber-700/20',
};

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export function ProjectSelector() {
  const { projects, createProject, selectProject, deleteProject, setView, isLoading } = useAppStore();

  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error('Please enter a project title');
      return;
    }
    const project = await createProject({
      title: title.trim(),
      description: description.trim(),
      genre,
    });
    if (project) {
      toast.success(`Project "${project.title}" created!`);
      setTitle('');
      setDescription('');
      setGenre('');
      setCreateOpen(false);
      await selectProject(project.id);
      setView('script-analyzer');
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    await deleteProject(projectToDelete.id);
    toast.success(`Project "${projectToDelete.title}" deleted`);
    setDeleteOpen(false);
    setProjectToDelete(null);
  };

  const handleOpen = async (id: string) => {
    await selectProject(id);
    setView('script-analyzer');
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen md:min-h-0">
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Clapperboard className="h-6 w-6 text-primary" />
              Your Projects
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Select a project to continue or create a new one
            </p>
          </div>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </motion.div>

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="border-dashed border-border/50 bg-card/30">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-2xl bg-primary/10 p-4 mb-4">
                  <FolderOpen className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">No Projects Yet</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  Create your first project to start using the AI-powered pre-production tools.
                </p>
                <Button className="mt-6 gap-2" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Create Your First Project
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {projects.map((project) => (
              <motion.div key={project.id} variants={fadeUp}>
                <Card
                  className="group cursor-pointer border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 h-full"
                  onClick={() => handleOpen(project.id)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                          {project.title}
                        </h3>
                        {project.genre && (
                          <Badge
                            variant="outline"
                            className={cn(
                              'mt-2 text-[10px] px-1.5 py-0',
                              genreColors[project.genre] || 'bg-primary/15 text-primary border-primary/20'
                            )}
                          >
                            <Film className="mr-1 h-2.5 w-2.5" />
                            {project.genre}
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setProjectToDelete(project);
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {project.description && (
                      <p className="mt-3 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(project.createdAt)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Create Project Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clapperboard className="h-5 w-5 text-primary" />
              Create New Project
            </DialogTitle>
            <DialogDescription>
              Set up your new film production project.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="proj-title">Project Title *</Label>
              <Input
                id="proj-title"
                placeholder="e.g., Midnight Horizon"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="proj-genre">Genre</Label>
              <Select value={genre} onValueChange={setGenre}>
                <SelectTrigger id="proj-genre">
                  <SelectValue placeholder="Select a genre" />
                </SelectTrigger>
                <SelectContent>
                  {GENRES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="proj-desc">Description</Label>
              <Textarea
                id="proj-desc"
                placeholder="A brief description of your project..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isLoading || !title.trim()}>
              {isLoading ? 'Creating...' : 'Create Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{projectToDelete?.title}</strong>? This action
              cannot be undone. All characters, scenes, concept art, and locations will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setProjectToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

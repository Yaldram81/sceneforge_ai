'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clapperboard,
  FileText,
  Users,
  LayoutGrid,
  Palette,
  MapPin,
  MessageSquare,
  Menu,
  X,
  ChevronDown,
  FolderOpen,
  Plus,
  Moon,
  Sun,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import type { AppView } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { LandingView } from '@/components/views/landing-view';
import { ProjectSelector } from '@/components/views/project-selector';
import ScriptAnalyzerView from '@/components/views/script-analyzer-view';
import CharactersView from '@/components/views/characters-view';
import StoryboardView from '@/components/views/storyboard-view';
import ConceptArtView from '@/components/views/concept-art-view';
import LocationScoutView from '@/components/views/location-scout-view';
import AIAssistantView from '@/components/views/ai-assistant-view';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';

interface NavItem {
  id: AppView | 'projects';
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

const navItems: NavItem[] = [
  { id: 'landing', label: 'Home', icon: <Clapperboard className="h-4 w-4" /> },
  { id: 'projects', label: 'Projects', icon: <FolderOpen className="h-4 w-4" /> },
  { id: 'script-analyzer', label: 'Script Analyzer', icon: <FileText className="h-4 w-4" /> },
  { id: 'characters', label: 'Characters', icon: <Users className="h-4 w-4" /> },
  { id: 'storyboard', label: 'Storyboard', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'concept-art', label: 'Concept Art', icon: <Palette className="h-4 w-4" /> },
  { id: 'location-scout', label: 'Location Scout', icon: <MapPin className="h-4 w-4" /> },
  { id: 'ai-assistant', label: 'AI Assistant', icon: <MessageSquare className="h-4 w-4" />, badge: 'AI' },
];

const GENRES = [
  'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi',
  'Thriller', 'Romance', 'Fantasy', 'Documentary',
  'Animation', 'Mystery', 'Western',
];

export function AppShell() {
  const {
    currentView,
    setView,
    projects,
    currentProject,
    fetchProjects,
    createProject,
    selectProject,
    isLoading,
  } = useAppStore();

  const isMobile = useIsMobile();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newGenre, setNewGenre] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleNavClick = (id: string) => {
    if (id === 'projects') {
      setView('landing');
    } else {
      setView(id as AppView);
    }
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newTitle.trim()) {
      toast.error('Please enter a project title');
      return;
    }
    const project = await createProject({
      title: newTitle.trim(),
      description: newDescription.trim(),
      genre: newGenre,
    });
    if (project) {
      toast.success(`Project "${project.title}" created!`);
      setNewTitle('');
      setNewDescription('');
      setNewGenre('');
      setCreateDialogOpen(false);
      await selectProject(project.id);
      setView('script-analyzer');
    }
  };

  const handleSelectProject = async (id: string) => {
    await selectProject(id);
    setView('script-analyzer');
    if (isMobile) setSidebarOpen(false);
  };

  const renderContent = () => {
    if (currentView === 'landing') {
      return <LandingView />;
    }
    if (!currentProject && currentView !== 'landing') {
      return <ProjectSelector />;
    }
    switch (currentView) {
      case 'script-analyzer':
        return <ScriptAnalyzerView />;
      case 'characters':
        return <CharactersView />;
      case 'storyboard':
        return <StoryboardView />;
      case 'concept-art':
        return <ConceptArtView />;
      case 'location-scout':
        return <LocationScoutView />;
      case 'ai-assistant':
        return <AIAssistantView />;
      default:
        return <LandingView />;
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-rose-500">
          <Clapperboard className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-tight">SceneForge AI</span>
          <span className="text-[10px] text-muted-foreground">Pre-Production Studio</span>
        </div>
      </div>

      <Separator className="opacity-50" />

      {/* Project Selector */}
      <div className="px-3 py-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between text-left font-normal"
            >
              <div className="flex items-center gap-2 truncate">
                {currentProject ? (
                  <>
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate text-xs">{currentProject.title}</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">Select a project...</span>
                )}
              </div>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            {projects.length === 0 ? (
              <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                No projects yet
              </div>
            ) : (
              projects.map((p) => (
                <DropdownMenuItem
                  key={p.id}
                  onClick={() => handleSelectProject(p.id)}
                  className="flex items-center gap-2"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-amber-400" />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium">{p.title}</span>
                    {p.genre && (
                      <span className="text-[10px] text-muted-foreground">{p.genre}</span>
                    )}
                  </div>
                  {currentProject?.id === p.id && (
                    <Badge variant="secondary" className="ml-auto text-[9px] px-1">
                      Active
                    </Badge>
                  )}
                </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-3.5 w-3.5" />
              New Project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator className="opacity-50" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-2 py-2">
        <nav className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const isActive = currentView === item.id || (item.id === 'projects' && currentView === 'landing');
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-200',
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <span className={cn(isActive && 'text-amber-400')}>{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <Badge
                    variant="secondary"
                    className="text-[9px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-amber-500/20"
                  >
                    {item.badge}
                  </Badge>
                )}
              </button>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t border-border/50 px-3 py-3">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {!mounted ? (
              <Sun className="h-4 w-4" />
            ) : theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          {currentProject && (
            <span className="text-[10px] text-muted-foreground truncate max-w-[120px]">
              {currentProject.title}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Mobile Header */}
      {isMobile && (
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-lg px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
            <div className="flex items-center gap-2">
              <Clapperboard className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold">SceneForge AI</span>
            </div>
          </div>
          {currentProject && (
            <Badge variant="outline" className="text-[10px]">
              {currentProject.title}
            </Badge>
          )}
        </header>
      )}

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        {!isMobile && (
          <aside className="sticky top-0 z-30 h-screen w-64 border-r border-border/50 bg-card/95 shrink-0">
            {sidebarContent}
          </aside>
        )}

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMobile && sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed left-0 top-0 z-50 h-screen w-[280px] bg-card/95 shadow-xl"
              >
                <div className="flex items-center justify-end px-3 pt-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col min-h-0 overflow-auto"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Create Project Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clapperboard className="h-5 w-5 text-amber-400" />
              Create New Project
            </DialogTitle>
            <DialogDescription>
              Start your next production. Add your project details below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Project Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Midnight Horizon"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="genre">Genre</Label>
              <Select value={newGenre} onValueChange={setNewGenre}>
                <SelectTrigger>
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
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="A brief description of your project..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateProject}
              disabled={isLoading || !newTitle.trim()}
              className="bg-gradient-to-r from-amber-600 to-rose-600 text-white hover:from-amber-700 hover:to-rose-700"
            >
              {isLoading ? 'Creating...' : 'Create Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

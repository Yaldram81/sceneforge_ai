import { create } from 'zustand';
import type {
  AppView,
  Project,
  ChatMessage,
  CreateProjectData,
  UpdateProjectData,
  CreateCharacterData,
  CreateSceneData,
  CreateConceptArtData,
  CreateLocationData,
  CreateStoryboardPanelData,
} from './types';

interface AppState {
  // State
  currentView: AppView;
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  aiChatMessages: ChatMessage[];

  // Navigation
  setView: (view: AppView) => void;

  // Project actions
  fetchProjects: () => Promise<void>;
  createProject: (data: CreateProjectData) => Promise<Project | null>;
  selectProject: (id: string) => Promise<void>;
  updateProject: (id: string, data: UpdateProjectData) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Character actions
  addCharacter: (data: CreateCharacterData) => Promise<void>;
  updateCharacter: (id: string, data: Partial<CreateCharacterData>) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;

  // Scene actions
  addScene: (data: CreateSceneData) => Promise<void>;
  updateScene: (id: string, data: Partial<CreateSceneData>) => Promise<void>;
  deleteScene: (id: string) => Promise<void>;

  // Storyboard panel actions
  addStoryboardPanel: (data: CreateStoryboardPanelData) => Promise<void>;
  updateStoryboardPanel: (id: string, data: Partial<CreateStoryboardPanelData>) => Promise<void>;
  deleteStoryboardPanel: (id: string) => Promise<void>;

  // Concept art actions
  addConcept: (data: CreateConceptArtData) => Promise<void>;
  updateConcept: (id: string, data: Partial<CreateConceptArtData>) => Promise<void>;
  deleteConcept: (id: string) => Promise<void>;

  // Location actions
  addLocation: (data: CreateLocationData) => Promise<void>;
  updateLocation: (id: string, data: Partial<CreateLocationData>) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;

  // AI Chat actions
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;

  // Loading
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  currentView: 'landing',
  projects: [],
  currentProject: null,
  isLoading: false,
  aiChatMessages: [],

  // Navigation
  setView: (view) => set({ currentView: view }),

  // Project actions
  fetchProjects: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to fetch projects');
      const projects: Project[] = await res.json();
      set({ projects });
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createProject: async (data) => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create project');
      const project: Project = await res.json();
      set((state) => ({ projects: [...state.projects, project] }));
      return project;
    } catch (error) {
      console.error('Failed to create project:', error);
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  selectProject: async (id) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (!res.ok) throw new Error('Failed to fetch project');
      const project: Project = await res.json();
      set({ currentProject: project });
    } catch (error) {
      console.error('Failed to select project:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  updateProject: async (id, data) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update project');
      const updated: Project = await res.json();
      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? updated : p)),
        currentProject: state.currentProject?.id === id ? updated : state.currentProject,
      }));
    } catch (error) {
      console.error('Failed to update project:', error);
    }
  },

  deleteProject: async (id) => {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project');
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProject: state.currentProject?.id === id ? null : state.currentProject,
      }));
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  },

  // Character actions
  addCharacter: async (data) => {
    try {
      const res = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add character');
      const character = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            characters: [...state.currentProject.characters, character],
          },
        };
      });
    } catch (error) {
      console.error('Failed to add character:', error);
    }
  },

  updateCharacter: async (id, data) => {
    try {
      const res = await fetch(`/api/characters/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update character');
      const updated = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            characters: state.currentProject.characters.map((c) =>
              c.id === id ? updated : c
            ),
          },
        };
      });
    } catch (error) {
      console.error('Failed to update character:', error);
    }
  },

  deleteCharacter: async (id) => {
    try {
      const res = await fetch(`/api/characters/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete character');
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            characters: state.currentProject.characters.filter((c) => c.id !== id),
          },
        };
      });
    } catch (error) {
      console.error('Failed to delete character:', error);
    }
  },

  // Scene actions
  addScene: async (data) => {
    try {
      const res = await fetch('/api/scenes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add scene');
      const scene = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: [...state.currentProject.scenes, scene],
          },
        };
      });
    } catch (error) {
      console.error('Failed to add scene:', error);
    }
  },

  updateScene: async (id, data) => {
    try {
      const res = await fetch(`/api/scenes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update scene');
      const updated = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: state.currentProject.scenes.map((s) =>
              s.id === id ? updated : s
            ),
          },
        };
      });
    } catch (error) {
      console.error('Failed to update scene:', error);
    }
  },

  deleteScene: async (id) => {
    try {
      const res = await fetch(`/api/scenes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete scene');
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: state.currentProject.scenes.filter((s) => s.id !== id),
          },
        };
      });
    } catch (error) {
      console.error('Failed to delete scene:', error);
    }
  },

  // Storyboard panel actions
  addStoryboardPanel: async (data) => {
    try {
      const res = await fetch('/api/storyboard-panels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add storyboard panel');
      const panel = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: state.currentProject.scenes.map((s) =>
              s.id === data.sceneId
                ? { ...s, panels: [...s.panels, panel] }
                : s
            ),
          },
        };
      });
    } catch (error) {
      console.error('Failed to add storyboard panel:', error);
    }
  },

  updateStoryboardPanel: async (id, data) => {
    try {
      const res = await fetch(`/api/storyboard-panels/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update storyboard panel');
      const updated = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: state.currentProject.scenes.map((s) => ({
              ...s,
              panels: s.panels.map((p) => (p.id === id ? updated : p)),
            })),
          },
        };
      });
    } catch (error) {
      console.error('Failed to update storyboard panel:', error);
    }
  },

  deleteStoryboardPanel: async (id) => {
    try {
      const res = await fetch(`/api/storyboard-panels/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete storyboard panel');
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            scenes: state.currentProject.scenes.map((s) => ({
              ...s,
              panels: s.panels.filter((p) => p.id !== id),
            })),
          },
        };
      });
    } catch (error) {
      console.error('Failed to delete storyboard panel:', error);
    }
  },

  // Concept art actions
  addConcept: async (data) => {
    try {
      const res = await fetch('/api/concepts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add concept art');
      const concept = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            concepts: [...state.currentProject.concepts, concept],
          },
        };
      });
    } catch (error) {
      console.error('Failed to add concept art:', error);
    }
  },

  updateConcept: async (id, data) => {
    try {
      const res = await fetch(`/api/concepts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update concept art');
      const updated = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            concepts: state.currentProject.concepts.map((c) =>
              c.id === id ? updated : c
            ),
          },
        };
      });
    } catch (error) {
      console.error('Failed to update concept art:', error);
    }
  },

  deleteConcept: async (id) => {
    try {
      const res = await fetch(`/api/concepts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete concept art');
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            concepts: state.currentProject.concepts.filter((c) => c.id !== id),
          },
        };
      });
    } catch (error) {
      console.error('Failed to delete concept art:', error);
    }
  },

  // Location actions
  addLocation: async (data) => {
    try {
      const res = await fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add location');
      const location = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            locations: [...state.currentProject.locations, location],
          },
        };
      });
    } catch (error) {
      console.error('Failed to add location:', error);
    }
  },

  updateLocation: async (id, data) => {
    try {
      const res = await fetch(`/api/locations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update location');
      const updated = await res.json();
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            locations: state.currentProject.locations.map((l) =>
              l.id === id ? updated : l
            ),
          },
        };
      });
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  },

  deleteLocation: async (id) => {
    try {
      const res = await fetch(`/api/locations/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete location');
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            locations: state.currentProject.locations.filter((l) => l.id !== id),
          },
        };
      });
    } catch (error) {
      console.error('Failed to delete location:', error);
    }
  },

  // AI Chat actions
  addChatMessage: (message) => {
    set((state) => ({ aiChatMessages: [...state.aiChatMessages, message] }));
  },

  clearChat: () => set({ aiChatMessages: [] }),

  // Loading
  setLoading: (loading) => set({ isLoading: loading }),
}));

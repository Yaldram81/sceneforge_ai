// View types for navigation
export type AppView =
  | 'landing'
  | 'script-analyzer'
  | 'characters'
  | 'storyboard'
  | 'concept-art'
  | 'location-scout'
  | 'ai-assistant';

// Database model types
export interface Project {
  id: string;
  title: string;
  description: string;
  genre: string;
  logline: string;
  script: string;
  createdAt: string;
  updatedAt: string;
  characters: Character[];
  scenes: Scene[];
  concepts: ConceptArt[];
  locations: LocationRef[];
}

export interface Character {
  id: string;
  projectId: string;
  name: string;
  role: string;
  description: string;
  backstory: string;
  personality: string;
  appearance: string;
  portraitB64: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  id: string;
  projectId: string;
  title: string;
  description: string;
  location: string;
  timeOfDay: string;
  mood: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  panels: StoryboardPanel[];
}

export interface StoryboardPanel {
  id: string;
  sceneId: string;
  description: string;
  imageUrl: string;
  cameraAngle: string;
  notes: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConceptArt {
  id: string;
  projectId: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  prompt: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocationRef {
  id: string;
  projectId: string;
  name: string;
  description: string;
  imageUrl: string;
  searchData: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// AI response types
export interface ScriptAnalysis {
  title: string;
  logline: string;
  genre: string;
  themes: string[];
  characters: { name: string; role: string; description: string }[];
  scenes: { title: string; description: string; location: string; timeOfDay: string; mood: string }[];
  toneAnalysis: string;
  suggestedBudget: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AISearchResult {
  name: string;
  description: string;
  searchResults: string;
  sourceUrl: string;
}

// Create/update payload types for convenience
export type CreateProjectData = Pick<Project, 'title' | 'description' | 'genre'>;
export type UpdateProjectData = Partial<Pick<Project, 'title' | 'description' | 'genre' | 'logline' | 'script'>>;
export type CreateCharacterData = Omit<Character, 'id' | 'createdAt' | 'updatedAt'>;
export type CreateSceneData = Omit<Scene, 'id' | 'createdAt' | 'updatedAt' | 'panels'>;
export type CreateStoryboardPanelData = Omit<StoryboardPanel, 'id' | 'createdAt' | 'updatedAt'>;
export type CreateConceptArtData = Omit<ConceptArt, 'id' | 'createdAt' | 'updatedAt'>;
export type CreateLocationData = Omit<LocationRef, 'id' | 'createdAt' | 'updatedAt'>;

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Project {
  id: string;
  title: string;
  bookType: string;
  currentChunkIndex: number;
  createdAt: string;
  updatedAt: string;
  sceneCount?: number;
  characterCount?: number;
}

export interface Character {
  id: string;
  projectId: string;
  name: string;
  visualDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  id: string;
  projectId: string;
  sceneNumber: number;
  originalTextChunk: string;
  status: 'PENDING' | 'GENERATED';
  visualPrompt?: string | null;
  negativePrompt?: string | null;
  audioScript?: string | null;
  videoToolUsed?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWithDetails extends Project {
  characters: Character[];
  scenes: Scene[];
}

export interface UploadResponse {
  project: Project;
  scenes: Scene[];
  totalScenes: number;
}

// Projects API
export const projectsApi = {
  getAll: () => api.get<Project[]>('/projects').then(res => res.data),
  getById: (id: string) => api.get<ProjectWithDetails>(`/projects/${id}`).then(res => res.data),
  delete: (id: string) => api.delete(`/projects/${id}`).then(res => res.data),
};

// Upload API
export const uploadApi = {
  uploadPDF: (file: File, title: string, bookType: 'Fiction' | 'Non-Fiction') => {
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('title', title);
    formData.append('bookType', bookType);
    return api.post<UploadResponse>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then(res => res.data);
  },
};

// Characters API
export const charactersApi = {
  generate: (projectId: string) => 
    api.post<{ characters: Character[]; message: string }>('/characters/generate', { projectId })
      .then(res => res.data),
  getByProject: (projectId: string) => 
    api.get<Character[]>(`/characters/project/${projectId}`).then(res => res.data),
};

// Scenes API
export const scenesApi = {
  getByProject: (projectId: string) => 
    api.get<Scene[]>(`/scenes/project/${projectId}`).then(res => res.data),
  getById: (id: string) => 
    api.get<Scene>(`/scenes/${id}`).then(res => res.data),
  generate: (sceneId: string, videoTool: 'Runway' | 'Pika' | 'Kling' | 'Luma') => 
    api.post<{ scene: Scene; generatedData: any }>('/scenes/generate', { sceneId, videoTool })
      .then(res => res.data),
  update: (id: string, data: Partial<Scene>) => 
    api.put<Scene>(`/scenes/${id}`, data).then(res => res.data),
};

export default api;


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Project, scenesApi, charactersApi, projectsApi } from '../lib/api';
import SceneList from './SceneList';
import SceneEditor from './SceneEditor';
import CharacterSheet from './CharacterSheet';

interface ProjectViewProps {
  project: Project;
  onBack: () => void;
}

export default function ProjectView({ project, onBack }: ProjectViewProps) {
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [videoTool, setVideoTool] = useState<'Runway' | 'Pika' | 'Kling' | 'Luma'>('Runway');

  const queryClient = useQueryClient();

  const { data: projectDetails } = useQuery({
    queryKey: ['project', project.id],
    queryFn: () => projectsApi.getById(project.id),
  });

  const { data: scenes = [] } = useQuery({
    queryKey: ['scenes', project.id],
    queryFn: () => scenesApi.getByProject(project.id),
  });

  const { data: characters = [] } = useQuery({
    queryKey: ['characters', project.id],
    queryFn: () => charactersApi.getByProject(project.id),
  });

  const generateCharactersMutation = useMutation({
    mutationFn: () => charactersApi.generate(project.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['characters', project.id] });
    },
  });

  const selectedScene = scenes.find(s => s.id === selectedSceneId) || scenes[0];
  if (selectedScene && !selectedSceneId) {
    setSelectedSceneId(selectedScene.id);
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900 px-3 py-1 rounded hover:bg-gray-100"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
          <span className={`px-2 py-1 text-xs rounded-full ${
            project.bookType === 'Fiction' 
              ? 'bg-purple-100 text-purple-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {project.bookType}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            Target Video Tool:
          </label>
          <select
            value={videoTool}
            onChange={(e) => setVideoTool(e.target.value as typeof videoTool)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Runway">Runway</option>
            <option value="Pika">Pika</option>
            <option value="Kling">Kling</option>
            <option value="Luma">Luma</option>
          </select>

          {characters.length === 0 && (
            <button
              onClick={() => generateCharactersMutation.mutate()}
              disabled={generateCharactersMutation.isPending}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {generateCharactersMutation.isPending ? 'Generating...' : 'Generate Characters'}
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Scene List */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <SceneList
            scenes={scenes}
            selectedSceneId={selectedSceneId}
            onSelectScene={setSelectedSceneId}
          />
        </div>

        {/* Center Panel - Scene Editor */}
        <div className="flex-1 overflow-y-auto">
          {selectedScene ? (
            <SceneEditor
              scene={selectedScene}
              videoTool={videoTool}
              onUpdate={() => {
                queryClient.invalidateQueries({ queryKey: ['scenes', project.id] });
              }}
            />
          ) : (
            <div className="p-8 text-center text-gray-500">
              No scenes available
            </div>
          )}
        </div>

        {/* Right Panel - Character Sheet */}
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
          <CharacterSheet characters={characters} />
        </div>
      </div>
    </div>
  );
}


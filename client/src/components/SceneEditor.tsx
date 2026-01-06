import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Scene, scenesApi } from '../lib/api';

interface SceneEditorProps {
  scene: Scene;
  videoTool: 'Runway' | 'Pika' | 'Kling' | 'Luma';
  onUpdate: () => void;
}

export default function SceneEditor({ scene, videoTool, onUpdate }: SceneEditorProps) {
  const [visualPrompt, setVisualPrompt] = useState(scene.visualPrompt || '');
  const [negativePrompt, setNegativePrompt] = useState(scene.negativePrompt || '');
  const [audioScript, setAudioScript] = useState(scene.audioScript || '');

  const queryClient = useQueryClient();

  useEffect(() => {
    setVisualPrompt(scene.visualPrompt || '');
    setNegativePrompt(scene.negativePrompt || '');
    setAudioScript(scene.audioScript || '');
  }, [scene]);

  const generateMutation = useMutation({
    mutationFn: () => scenesApi.generate(scene.id, videoTool),
    onSuccess: (data) => {
      setVisualPrompt(data.scene.visualPrompt || '');
      setNegativePrompt(data.scene.negativePrompt || '');
      setAudioScript(data.scene.audioScript || '');
      queryClient.invalidateQueries({ queryKey: ['scenes'] });
      onUpdate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<Scene>) => scenesApi.update(scene.id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenes'] });
      onUpdate();
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      visualPrompt,
      negativePrompt,
      audioScript,
    });
  };

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Scene {scene.sceneNumber}
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {generateMutation.isPending ? 'Generating...' : scene.status === 'GENERATED' ? 'Regenerate' : 'Generate'}
          </button>
          {scene.status === 'GENERATED' && (
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>

      {/* Original Text */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Original Text
        </label>
        <div className="bg-gray-50 border border-gray-300 rounded-md p-4 max-h-48 overflow-y-auto">
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {scene.originalTextChunk}
          </p>
        </div>
      </div>

      {/* Visual Prompt */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Visual Prompt
        </label>
        <textarea
          value={visualPrompt}
          onChange={(e) => setVisualPrompt(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-32 font-mono text-sm"
          placeholder="Visual prompt will appear here after generation..."
        />
      </div>

      {/* Negative Prompt */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Negative Prompt
        </label>
        <textarea
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-24 font-mono text-sm"
          placeholder="Negative prompt will appear here after generation..."
        />
      </div>

      {/* Audio Script */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Audio Script (JSON)
        </label>
        <textarea
          value={audioScript}
          onChange={(e) => setAudioScript(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-48 font-mono text-sm"
          placeholder="Audio script will appear here after generation..."
        />
      </div>

      {generateMutation.isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {generateMutation.error instanceof Error
            ? generateMutation.error.message
            : 'Failed to generate scene prompt'}
        </div>
      )}

      {updateMutation.isSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          Changes saved successfully!
        </div>
      )}
    </div>
  );
}


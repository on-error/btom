import { Scene } from '../lib/api';

interface SceneListProps {
  scenes: Scene[];
  selectedSceneId: string | null;
  onSelectScene: (sceneId: string) => void;
}

export default function SceneList({ scenes, selectedSceneId, onSelectScene }: SceneListProps) {
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Scenes</h2>
      <div className="space-y-2">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            onClick={() => onSelectScene(scene.id)}
            className={`w-full text-left p-3 rounded-lg border transition-colors ${
              selectedSceneId === scene.id
                ? 'bg-blue-50 border-blue-300'
                : scene.status === 'GENERATED'
                ? 'bg-green-50 border-green-200 hover:bg-green-100'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-900">
                Scene {scene.sceneNumber}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  scene.status === 'GENERATED' ? 'bg-green-500' : 'bg-gray-400'
                }`}
              />
            </div>
            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
              {scene.originalTextChunk.substring(0, 60)}...
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}


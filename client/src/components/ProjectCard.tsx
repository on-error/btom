import { Project } from '../lib/api';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{project.title}</h3>
        <span className={`px-2 py-1 text-xs rounded-full ${
          project.bookType === 'Fiction' 
            ? 'bg-purple-100 text-purple-800' 
            : 'bg-green-100 text-green-800'
        }`}>
          {project.bookType}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>Scenes:</span>
          <span className="font-medium">{project.sceneCount || 0}</span>
        </div>
        <div className="flex justify-between">
          <span>Characters:</span>
          <span className="font-medium">{project.characterCount || 0}</span>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        Created: {new Date(project.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}


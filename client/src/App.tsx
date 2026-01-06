import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import Dashboard from './components/Dashboard';
import ProjectView from './components/ProjectView';
import { Project } from './lib/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        {selectedProject ? (
          <ProjectView 
            project={selectedProject} 
            onBack={() => setSelectedProject(null)}
          />
        ) : (
          <Dashboard onSelectProject={setSelectedProject} />
        )}
      </div>
    </QueryClientProvider>
  );
}

export default App;


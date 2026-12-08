import { useState, useEffect } from "react";
import { ProjectContext } from "./ProjectContext";
import { useAuth } from "./AuthContext";
import api from "@/lib/api";

export function ProjectProvider({ children }) {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [currentProject, setCurrentProject] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // Load projects from API
    useEffect(() => {
        const loadProjects = async () => {
            if (authLoading) return;
            
            if (!isAuthenticated) {
                setProjects([]);
                setCurrentProject(null);
                setLoading(false);
                return;
            }

            console.log('🔄 Loading projects from API...');
            try {
                const response = await api.getProjects();
                console.log('📦 API Response:', response);
                
                if (!response) return;

                const fetchedProjects = response.projects || [];
                console.log('✅ Projects loaded:', fetchedProjects.length);
                setProjects(fetchedProjects);

                // Load from localStorage if exists
                const saved = localStorage.getItem('currentProject');
                if (saved) {
                    try {
                        const savedProject = JSON.parse(saved);
                        // Verify the project still exists
                        const exists = fetchedProjects.find(p => p.id === savedProject.id || p._id === savedProject.id);
                        if (exists) {
                            setCurrentProject(exists);
                        } else if (fetchedProjects.length > 0) {
                            setCurrentProject(fetchedProjects[0]);
                            localStorage.setItem('currentProject', JSON.stringify(fetchedProjects[0]));
                        }
                    } catch (e) {
                        console.error('Failed to load project from localStorage', e);
                        if (fetchedProjects.length > 0) {
                            setCurrentProject(fetchedProjects[0]);
                        }
                    }
                } else if (fetchedProjects.length > 0) {
                    setCurrentProject(fetchedProjects[0]);
                    localStorage.setItem('currentProject', JSON.stringify(fetchedProjects[0]));
                }
            } catch (error) {
                console.error('❌ Failed to load projects:', error);
                setProjects([]);
                setCurrentProject(null);
            } finally {
                setLoading(false);
            }
        };

        loadProjects();
    }, [isAuthenticated, authLoading]);

    const switchProject = (projectId) => {
        const project = projects.find(p => (p.id || p._id) === projectId);
        if (project) {
            setCurrentProject(project);
            localStorage.setItem('currentProject', JSON.stringify(project));
        }
    };

    const addProject = async (newProject) => {
        try {
            const createdProject = await api.createProject(newProject);
            setProjects([...projects, createdProject]);
            setCurrentProject(createdProject);
            localStorage.setItem('currentProject', JSON.stringify(createdProject));
            return createdProject;
        } catch (error) {
            console.error('Failed to create project:', error);
            // Fallback to local creation
            const project = {
                ...newProject,
                id: `proj_${Date.now()}`,
                createdAt: new Date().toISOString(),
                apiKey: `key_${Math.random().toString(36).substr(2, 9)}`,
            };
            setProjects([...projects, project]);
            setCurrentProject(project);
            localStorage.setItem('currentProject', JSON.stringify(project));
            return project;
        }
    };

    const deleteProject = async (projectId) => {
        try {
            await api.deleteProject(projectId);
            const updatedProjects = projects.filter(p => (p.id || p._id) !== projectId);
            setProjects(updatedProjects);
            
            // If current project was deleted, switch to first available
            if ((currentProject?.id || currentProject?._id) === projectId) {
                const newCurrent = updatedProjects[0] || null;
                setCurrentProject(newCurrent);
                if (newCurrent) {
                    localStorage.setItem('currentProject', JSON.stringify(newCurrent));
                } else {
                    localStorage.removeItem('currentProject');
                }
            }
        } catch (error) {
            console.error('Failed to delete project:', error);
            throw error;
        }
    };

    const refreshProjects = async () => {
        try {
            const response = await api.getProjects();
            const fetchedProjects = response.projects || [];
            setProjects(fetchedProjects);
            
            // Update current project if it's in the list
            if (currentProject) {
                const updated = fetchedProjects.find(p => (p._id || p.id) === (currentProject._id || currentProject.id));
                if (updated) {
                    setCurrentProject(updated);
                    localStorage.setItem('currentProject', JSON.stringify(updated));
                }
            }
        } catch (error) {
            console.error('Failed to refresh projects:', error);
        }
    };

    return (
        <ProjectContext.Provider
            value={{
                currentProject,
                setCurrentProject,
                projects,
                switchProject,
                addProject,
                deleteProject,
                refreshProjects,
                loading
            }}
        >
            {children}
        </ProjectContext.Provider>
    );
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('sniplog_token');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    };

    console.log('API Request:', { url, method: options.method || 'GET' });

    try {
      const response = await fetch(url, config);
      
      console.log('API Response:', { 
        url, 
        status: response.status, 
        ok: response.ok 
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('API Data received:', { url, dataKeys: Object.keys(data) });
      return data;
    } catch (error) {
      console.error('API request failed:', { url, error: error.message });
      throw error;
    }
  }

  // Error endpoints
  async getErrors(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/errors${queryString ? `?${queryString}` : ''}`);
  }

  async getErrorById(id) {
    return this.request(`/errors/${id}`);
  }

  async updateErrorStatus(id, data) {
    return this.request(`/errors/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getErrorStats(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/errors/stats${queryString ? `?${queryString}` : ''}`);
  }

  // Project endpoints
  async getProjects() {
    return this.request('/projects');
  }

  async getProjectById(id) {
    return this.request(`/projects/${id}`);
  }

  async createProject(data) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProject(id, data) {
    return this.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProject(id) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  async addTeamMember(projectId, data) {
    return this.request(`/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export default new ApiService();

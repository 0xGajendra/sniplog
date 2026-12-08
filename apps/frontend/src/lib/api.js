import { toast } from "@/hooks/use-toast";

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

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        console.warn('Unauthorized access. Session cleared.');
        localStorage.removeItem('sniplog_token');
        localStorage.removeItem('sniplog_user');
        throw new Error('Unauthorized');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        const errorMessage = errorData.error || `HTTP Error ${response.status}`;

        console.error('API Error details:', {
          url,
          status: response.status,
          statusText: response.statusText,
          data: errorData
        });

        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });

        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      if (error.message !== 'Unauthorized access, redirecting to login...') {
        console.error('Network or system error:', error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to the server. Please check your internet or try again later.",
          variant: "destructive",
        });
      }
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

  // Invitation endpoints
  async createInvitation(projectId, data) {
    return this.request(`/projects/${projectId}/invites`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getInvitation(token) {
    return this.request(`/invites/${token}`);
  }

  async acceptInvitation(token) {
    return this.request(`/invites/${token}/accept`, {
      method: 'POST',
    });
  }

  async getProjectInvitations(projectId) {
    return this.request(`/projects/${projectId}/invites`);
  }

  // Webhook endpoints
  async getWebhooks(projectId) {
    return this.request(`/projects/${projectId}/webhooks`);
  }

  async createWebhook(projectId, data) {
    return this.request(`/projects/${projectId}/webhooks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWebhook(projectId, webhookId, data) {
    return this.request(`/projects/${projectId}/webhooks/${webhookId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteWebhook(projectId, webhookId) {
    return this.request(`/projects/${projectId}/webhooks/${webhookId}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export default new ApiService();

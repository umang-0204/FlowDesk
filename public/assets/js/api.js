/**
 * FlowDesk Centralized API Service Wrapper
 */

const API_BASE = './api';

const API = {
  async request(endpoint, options = {}) {
    const defaultHeaders = {
      'Accept': 'application/json'
    };

    if (options.body && !(options.body instanceof FormData) && typeof options.body === 'object') {
      defaultHeaders['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    options.headers = {
      ...defaultHeaders,
      ...(options.headers || {})
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, options);
      const data = await response.json();

      if (response.status === 401) {
        // Broadcast session expired event
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }

      if (!response.ok || data.success === false) {
        const error = new Error(data.message || 'An error occurred during request.');
        error.errors = data.errors;
        error.status = response.status;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`API Error on ${endpoint}:`, err);
      throw err;
    }
  },

  // Auth Endpoints
  auth: {
    register: (userData) => API.request('/auth/register', { method: 'POST', body: userData }),
    login: (credentials) => API.request('/auth/login', { method: 'POST', body: credentials }),
    logout: () => API.request('/auth/logout', { method: 'POST' }),
    me: () => API.request('/auth/me'),
    updateProfile: (profileData) => API.request('/profile', { method: 'PATCH', body: profileData })
  },

  // Dashboard & Stats
  stats: {
    get: () => API.request('/stats')
  },

  // Contacts Endpoints
  contacts: {
    list: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return API.request(`/contacts?${queryString}`);
    },
    create: (contactData) => API.request('/contacts', { method: 'POST', body: contactData }),
    getDetails: (id) => API.request(`/contacts/${id}`),
    update: (id, contactData) => API.request(`/contacts/${id}`, { method: 'PATCH', body: contactData }),
    delete: (id) => API.request(`/contacts/${id}`, { method: 'DELETE' })
  },

  // Notes Endpoints
  notes: {
    add: (contactId, content) => API.request(`/contacts/${contactId}/notes`, { method: 'POST', body: { content } }),
    delete: (noteId) => API.request(`/notes/${noteId}`, { method: 'DELETE' })
  },

  // Tags Endpoints
  tags: {
    list: () => API.request('/tags'),
    create: (name, color) => API.request('/tags', { method: 'POST', body: { name, color } }),
    attach: (contactId, tagData) => API.request(`/contacts/${contactId}/tags`, { method: 'POST', body: tagData }),
    detach: (contactId, tagId) => API.request(`/contacts/${contactId}/tags/${tagId}`, { method: 'DELETE' })
  },

  // Activity Log
  activity: {
    list: (limit = 20) => API.request(`/activity?limit=${limit}`)
  }
};

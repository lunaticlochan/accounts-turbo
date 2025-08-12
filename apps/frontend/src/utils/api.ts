import { API_BASE_URL, getApiHeaders } from '../config/api';

/**
 * Authenticated fetch wrapper that automatically includes API key
 */
export const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const defaultHeaders = getApiHeaders();
  
  const mergedOptions: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  return fetch(url, mergedOptions);
};

/**
 * API helper functions
 */
export const apiHelpers = {
  get: (endpoint: string) => 
    authenticatedFetch(`${API_BASE_URL}${endpoint}`),
    
  post: (endpoint: string, data: any) => 
    authenticatedFetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  put: (endpoint: string, data: any) => 
    authenticatedFetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (endpoint: string) => 
    authenticatedFetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
    }),
};

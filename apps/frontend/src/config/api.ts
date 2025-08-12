// API Configuration using environment variables
const getApiBaseUrl = (): string => {
  // Use environment variable if available
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // Fallback for development
  if (import.meta.env.DEV) {
    return 'http://localhost:8080';
  }
  
  // Production fallback - assumes API is on same domain with /api prefix
  const currentHost = window.location.hostname;
  const protocol = window.location.protocol;
  
  if (currentHost.includes('localhost') || currentHost.includes('127.0.0.1')) {
    return 'http://localhost:8080';
  }
  
  // Cloud deployment - adjust based on your setup
  return `${protocol}//${currentHost}/api`;
};

export const API_BASE_URL = getApiBaseUrl();

// API Key from environment variables
export const API_KEY = import.meta.env.VITE_API_KEY || 'acc_tracker_2025_secure_key_xyz789';

// Common headers for all API requests
export const getApiHeaders = () => ({
  'Content-Type': 'application/json',
  'x-api-key': API_KEY,
  'X-Requested-With': 'XMLHttpRequest', // Security: Helps prevent CSRF
  'Accept': 'application/json',
});

// Enhanced fetch wrapper with error handling and security
export const apiCall = async (
  endpoint: string, 
  options: RequestInit = {}
): Promise<any> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: getApiHeaders(),
    credentials: 'omit', // Don't send cookies for API key auth
    ...options,
  };

  // Merge headers if custom headers are provided
  if (options.headers) {
    defaultOptions.headers = {
      ...defaultOptions.headers,
      ...options.headers,
    };
  }

  try {
    const response = await fetch(url, defaultOptions);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    throw error;
  }
};

// For debugging
console.log('API Base URL:', API_BASE_URL);
console.log('API Key configured:', API_KEY ? 'Yes' : 'No');

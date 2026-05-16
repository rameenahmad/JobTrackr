import { useAuthStore } from '../store/useAuthStore';

const API_URL = 'http://localhost:4000/api';

export const api = async (endpoint, options = {}) => {
  const { token, logout } = useAuthStore.getState();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  let response;
  try {
    const fullUrl = `${API_URL}${endpoint}`;
    console.log('[API] Fetching:', fullUrl);
    response = await fetch(fullUrl, config);
    console.log('[API] Response status:', response.status, '| URL:', response.url);
  } catch (error) {
    // Network error
    throw new Error('Network error. Please check your connection.');
  }

  if (response.status === 401 && !endpoint.includes('/auth/login')) {
    logout();
    throw new Error('Session expired. Please log in again.');
  }

  if (!response.ok) {
    const bodyText = await response.text();
    console.log('[API] Error body:', bodyText);
    let errorMsg = `Request failed (${response.status})`;
    try {
      const data = JSON.parse(bodyText);
      errorMsg = data.error || data.message || errorMsg;
      
      // Customize login errors specifically
      if (endpoint.includes('/auth/login') && errorMsg.toLowerCase().includes('invalid login credentials')) {
        errorMsg = "This account doesn't exist. Please try signing up first.";
      }
    } catch (e) {
      // Body isn't JSON
      errorMsg = `Server error (${response.status})`;
    }
    throw new Error(errorMsg);
  }

  // Handle empty responses (like from DELETE)
  if (response.status === 204) return null;
  
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Exchange Google credential for JWT token
 */
export const googleLogin = async (credential) => {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ credential }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Authentication failed');
  }

  return response.json();
};

/**
 * Get current authenticated user
 */
export const getMe = async (token) => {
  const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get user');
  }

  return response.json();
};

/**
 * Logout user (client-side only for JWT)
 */
export const logout = () => {
  localStorage.removeItem('sniplog_token');
  localStorage.removeItem('sniplog_user');
};

/**
 * Get stored token
 */
export const getToken = () => {
  return localStorage.getItem('sniplog_token');
};

/**
 * Store auth data
 */
export const storeAuth = (token, user) => {
  localStorage.setItem('sniplog_token', token);
  localStorage.setItem('sniplog_user', JSON.stringify(user));
};

/**
 * Get stored user
 */
export const getStoredUser = () => {
  const user = localStorage.getItem('sniplog_user');
  return user ? JSON.parse(user) : null;
};

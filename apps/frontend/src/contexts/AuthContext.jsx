import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { googleLogin as apiGoogleLogin, getMe, logout as apiLogout, getToken, storeAuth, getStoredUser } from '@/lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = getToken();
      
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getMe(token);
        setUser(response.user);
      } catch (err) {
        console.error('Auth check failed:', err);
        // Token is invalid, clear it
        apiLogout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Handle Google login
  const loginWithGoogle = useCallback(async (credential) => {
    setError(null);
    try {
      const response = await apiGoogleLogin(credential);
      storeAuth(response.token, response.user);
      setUser(response.user);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Handle logout
  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    loginWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

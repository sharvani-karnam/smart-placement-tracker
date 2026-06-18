import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const response = await API.get('/auth/profile');
          setUser(response.data.user);
        } catch (error) {
          console.error('Failed to load profile on boot:', error);
          logout();
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const { token: apiToken, user: apiUser } = response.data;
      localStorage.setItem('token', apiToken);
      setToken(apiToken);
      setUser(apiUser);
      return apiUser;
    } catch (error) {
      throw error.response?.data || { message: 'Authentication failed' };
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const response = await API.post('/auth/register', { name, email, password, role });
      const { token: apiToken, user: apiUser } = response.data;
      localStorage.setItem('token', apiToken);
      setToken(apiToken);
      setUser(apiUser);
      return apiUser;
    } catch (error) {
      throw error.response?.data || { message: 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (resumeUrl, skills) => {
    try {
      const response = await API.put('/student/profile', { resumeUrl, skills });
      const { user: updatedUser } = response.data;
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update credentials' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

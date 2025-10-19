import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Helpers to manage users in localStorage (simple local demo store)
  const getStoredUsers = () => {
    try {
      const raw = localStorage.getItem('users');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const setStoredUsers = (users) => {
    localStorage.setItem('users', JSON.stringify(users));
  };

  const login = async (email, password) => {
    const users = getStoredUsers();
    const foundUser = users.find(u => u.email === email && u.password === password);

    if (!foundUser) return false;

    const { password: _ignored, ...userWithoutPassword } = foundUser;
    const enrichedUser = {
      ...userWithoutPassword,
      lastLogin: new Date().toISOString(),
    };
    setUser(enrichedUser);
    localStorage.setItem('user', JSON.stringify(enrichedUser));
    return true;
  };

  const register = async (name, email, password, role = 'customer') => {
    // In a real app, validate on server; this is a local demo implementation
    const users = getStoredUsers();

    // Prevent duplicate registrations
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists');
    }

    // Respect selected role without domain restrictions, sanitize input
    const normalizedRole = String(role).toLowerCase() === 'admin' ? 'admin' : 'customer';

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // NOTE: stored in plain text for demo purposes only
      role: normalizedRole,
      defaultAnonymity: false,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    const nextUsers = [...users, newUser];
    setStoredUsers(nextUsers);

    const { password: _ignored, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  // Update profile (name, email, optional avatar URL in future)
  const updateProfile = (updates) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(next));
      return next;
    });
  };

  // Change password (mock only - no real backend)
  const changePassword = async (_oldPassword, _newPassword) => {
    // Simulate async
    return true;
  };

  // Set default anonymity preference
  const setDefaultAnonymity = (value) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, defaultAnonymity: !!value };
      localStorage.setItem('user', JSON.stringify(next));
      return next;
    });
  };

  // Deactivate account (local only)
  const deactivateAccount = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, changePassword, setDefaultAnonymity, deactivateAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './components/auth/AuthLayout';
import MainLayout from './components/layout/MainLayout';
import { Toaster } from './components/ui/toaster';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing authentication
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    setUser(null);
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading MUSIK...</div>
      </div>
    );
  }

  return (
    <div className="App min-h-screen bg-black">
      <Router>
        <Routes>
          <Route 
            path="/auth/*" 
            element={
              isAuthenticated ? 
              <Navigate to="/" replace /> : 
              <AuthLayout onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/*" 
            element={
              isAuthenticated ? 
              <MainLayout user={user} onLogout={handleLogout} /> : 
              <Navigate to="/auth/login" replace />
            } 
          />
        </Routes>
      </Router>
      <Toaster />
    </div>
  );
}

export default App;
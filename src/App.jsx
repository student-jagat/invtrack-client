import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';

export default function App() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Periodic check to detect Uvicorn Backend state
    async function checkHealth() {
      const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      try {
        const res = await fetch(BASE_URL, { signal: AbortSignal.timeout(1200) });
        setIsOffline(!res.ok);
      } catch (err) {
        setIsOffline(true);
      }
    }
    
    checkHealth();
    const interval = setInterval(checkHealth, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div id="app-container">
        <Sidebar />
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100vh', overflow: 'hidden' }}>
          
          {/* Gorgeous Dynamic Offline Status Warning Banner */}
          {isOffline && (
            <div style={{ 
              background: '#3c2a13', 
              color: '#fbbf24', 
              padding: '0.65rem 2rem', 
              fontSize: '0.85rem', 
              fontWeight: '500', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '0.65rem', 
              borderBottom: '1px solid #2a2a2a',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}>
              <AlertTriangle size={15} />
              <span>Offline Mode: Operating on browser local database. Run Docker and backend API to activate PostgreSQL sync.</span>
            </div>
          )}
          
          <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/orders" element={<Orders />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

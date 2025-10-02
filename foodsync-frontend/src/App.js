import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';
import LandingPage from './components/LandingPage';
import CustomerDashboard from './components/CustomerDashboard';
import ServerDashboard from './components/ServerDashboard';
import AdminDashboard from './components/AdminDashboard';
import LoginPage from './components/LoginPage';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer" element={<CustomerDashboard />} />
          <Route path="/server" element={<LoginPage userType="server" />} />
          <Route path="/server/dashboard" element={<ServerDashboard />} />
          <Route path="/admin" element={<LoginPage userType="admin" />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
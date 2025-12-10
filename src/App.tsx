import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './services/auth';
import { Navbar } from './components/layout/Navbar';

// Placeholder Pages (We will implement these next)
const Landing = () => (
  <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-4">
    <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent mb-6">
      Where Vision Meets Execution
    </h1>
    <p className="text-xl text-slate-400 max-w-2xl mb-8">
      The premium platform for visionaries to find top-tier developers.
      Turn your ideas into reality through our competitive and collaborative ecosystem.
    </p>
    <div className="flex gap-4">
      <Link to="/register" className="btn-primary text-lg px-8 py-3 rounded-lg inline-block">Start Building</Link>
      <Link to="/developer/market" className="btn-secondary text-lg px-8 py-3 rounded-lg inline-block">Explore Missions</Link>
    </div>
  </div>
);

import Login from './pages/Login';
import Register from './pages/Register';
import ProposerDashboard from './pages/proposer/Dashboard';
import CreateProposal from './pages/proposer/CreateProposal';
import Marketplace from './pages/developer/Marketplace';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/proposer/dashboard" element={<ProposerDashboard />} />
              <Route path="/proposer/create" element={<CreateProposal />} />
              <Route path="/developer/market" element={<Marketplace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

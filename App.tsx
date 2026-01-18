
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './components/Home';
import ImageTool from './components/ImageTool';
import VideoTool from './components/VideoTool';

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center glass">
        <div className="flex items-center gap-4">
          {!isHome && (
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <i className="fa-solid fa-arrow-left"></i>
            </button>
          )}
          <Link to="/" className="text-2xl font-bold tracking-tighter hover:opacity-80 transition-opacity">
            LIA <span className="text-blue-500">AI</span>
          </Link>
        </div>
        <div className="hidden md:block text-sm text-gray-400 font-medium">
          escreva. a inteligência cria.
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-24 pb-12 px-4 max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/image" element={<ImageTool />} />
          <Route path="/video" element={<VideoTool />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-500 text-xs border-t border-white/5">
        &copy; {new Date().getFullYear()} LIA AI. Todos os direitos reservados.
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;

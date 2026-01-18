
import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-12">
      <div className="space-y-4">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500">
          LIA AI
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 font-light">
          escreva. a inteligência cria.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl px-4">
        <button
          onClick={() => navigate('/image')}
          className="group relative h-64 overflow-hidden rounded-2xl glass hover:border-blue-500/50 transition-all duration-500 flex flex-col items-center justify-center space-y-4"
        >
          <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
            <i className="fa-solid fa-wand-sparkles text-3xl text-blue-400"></i>
          </div>
          <div className="text-left px-8 z-10">
            <h2 className="text-2xl font-bold mb-1">Criar Imagem</h2>
            <p className="text-sm text-gray-400">Gere ilustrações e fotos realistas instantaneamente.</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/video')}
          className="group relative h-64 overflow-hidden rounded-2xl glass hover:border-purple-500/50 transition-all duration-500 flex flex-col items-center justify-center space-y-4"
        >
          <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
            <i className="fa-solid fa-clapperboard text-3xl text-purple-400"></i>
          </div>
          <div className="text-left px-8 z-10">
            <h2 className="text-2xl font-bold mb-1">Criar Vídeo</h2>
            <p className="text-sm text-gray-400">Transforme ideias em vídeos cinematográficos com som.</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default Home;

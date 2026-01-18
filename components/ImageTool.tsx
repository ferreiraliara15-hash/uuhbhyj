
import React, { useState, useRef } from 'react';
import { generateImage } from '../services/gemini';
import { GenerationState } from '../types';

const ImageTool: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  // Fixed: Added missing properties 'analyzing' and 'interpretation' to match the GenerationState interface
  const [state, setState] = useState<GenerationState>({
    loading: false,
    error: null,
    resultUrl: null,
    status: '',
    analyzing: false,
    interpretation: null
  });
  
  const isDemo = !process.env.API_KEY || process.env.API_KEY === "undefined";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedImage) return;

    setState({ ...state, loading: true, error: null, resultUrl: null, status: 'Gerando imagem...' });

    try {
      const result = await generateImage(prompt, selectedImage || undefined);
      // Fixed: Use spread operator to ensure all properties of GenerationState are preserved
      setState({ ...state, loading: false, error: null, resultUrl: result, status: '' });
    } catch (err: any) {
      setState({ ...state, loading: false, error: err.message || 'Erro ao gerar imagem.', status: '' });
    }
  };

  const downloadImage = () => {
    if (!state.resultUrl) return;
    const link = document.createElement('a');
    link.href = state.resultUrl;
    link.download = `lia-ai-image-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <h2 className="text-3xl font-bold">Estúdio de Imagem</h2>
          {isDemo && (
            <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-500 text-[10px] font-bold rounded border border-yellow-500/20 uppercase tracking-widest">Demo</span>
          )}
        </div>
        <p className="text-gray-400">Descreva sua visão ou envie uma imagem para edição.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Sua ideia</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Uma cidade futurista em estilo neon, 8k, cinematográfico..."
              className="w-full h-40 bg-[#111] border border-white/10 rounded-xl p-4 focus:outline-none focus:border-blue-500/50 transition-colors resize-none text-white placeholder:text-gray-600"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Referência / Editar (Opcional)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-white/20 transition-all bg-white/2 overflow-hidden"
            >
              {selectedImage ? (
                <img src={selectedImage} alt="Referência" className="w-full h-full object-cover" />
              ) : (
                <>
                  <i className="fa-solid fa-image text-2xl text-gray-500 mb-2"></i>
                  <p className="text-xs text-gray-500">Clique para enviar</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
            {selectedImage && (
              <button 
                onClick={() => setSelectedImage(null)}
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                Remover imagem
              </button>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={state.loading || (!prompt && !selectedImage)}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            {state.loading ? (
              <>
                <i className="fa-solid fa-circle-notch animate-spin"></i>
                Criando...
              </>
            ) : (
              <>
                <i className="fa-solid fa-sparkles"></i>
                Gerar Imagem
              </>
            )}
          </button>
          
          {state.error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
              {state.error}
            </div>
          )}
        </div>

        <div className="flex flex-col h-full">
          <div className="flex-grow aspect-square rounded-2xl glass flex items-center justify-center relative overflow-hidden bg-white/2">
            {state.resultUrl ? (
              <img src={state.resultUrl} alt="Gerada por LIA AI" className="w-full h-full object-cover animate-in fade-in duration-1000" />
            ) : (
              <div className="text-center text-gray-600 px-8">
                {state.loading ? (
                  <div className="space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm animate-pulse">{state.status}</p>
                  </div>
                ) : (
                  <>
                    <i className="fa-regular fa-image text-5xl mb-4 opacity-20"></i>
                    <p>Sua criação aparecerá aqui</p>
                  </>
                )}
              </div>
            )}
          </div>
          
          {state.resultUrl && (
            <button
              onClick={downloadImage}
              className="mt-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-download"></i>
              Baixar Imagem
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageTool;
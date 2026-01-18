
import React, { useState, useRef, useEffect } from 'react';
import { generateVideo, analyzePrompt } from '../services/gemini';
import { GenerationState, VideoInterpretation } from '../types';

const VideoTool: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [state, setState] = useState<GenerationState>({
    loading: false,
    error: null,
    resultUrl: null,
    status: '',
    analyzing: false,
    interpretation: null
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeyModal = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && typeof aistudio.openSelectKey === 'function') {
      await aistudio.openSelectKey();
      setHasApiKey(true);
      setIsDemoMode(false);
    }
  };

  const handleStartDemo = () => setIsDemoMode(true);

  const handleAnalyze = async () => {
    if (!prompt.trim()) return;
    setState(prev => ({ ...prev, analyzing: true, error: null }));
    try {
      const interp = await analyzePrompt(prompt);
      setState(prev => ({ ...prev, analyzing: false, interpretation: interp }));
    } catch (err) {
      setState(prev => ({ ...prev, analyzing: false, error: "Erro ao analisar descrição." }));
    }
  };

  const updatePart = (key: keyof VideoInterpretation, value: string) => {
    if (!state.interpretation) return;
    setState(prev => ({
      ...prev,
      interpretation: { ...prev.interpretation!, [key]: value }
    }));
  };

  const handleGenerate = async () => {
    if (!state.interpretation) return;
    setState(prev => ({ ...prev, loading: true, error: null, resultUrl: null, status: 'Gerando vídeo fiel...' }));

    try {
      const result = await generateVideo(
        state.interpretation, 
        selectedImage || undefined,
        (status) => setState(prev => ({ ...prev, status }))
      );
      setState(prev => ({ ...prev, loading: false, resultUrl: result, status: '' }));
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, error: err.message || 'Erro ao gerar vídeo.', status: '' }));
    }
  };

  const downloadVideo = () => {
    if (!state.resultUrl) return;
    const link = document.createElement('a');
    link.href = state.resultUrl;
    link.download = `lia-ai-video-${Date.now()}.mp4`;
    link.click();
  };

  if (!hasApiKey && !isDemoMode) {
    return (
      <div className="max-w-xl mx-auto flex flex-col items-center justify-center space-y-8 min-h-[50vh] animate-in zoom-in-95 duration-500">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto">
            <i className="fa-solid fa-clapperboard text-3xl text-purple-400"></i>
          </div>
          <h2 className="text-3xl font-bold">Estúdio de Vídeo</h2>
          <p className="text-gray-400 leading-relaxed">
            Você descreve. O vídeo acontece exatamente assim.
          </p>
        </div>
        <div className="w-full flex flex-col gap-3">
          <button onClick={handleOpenKeyModal} className="w-full py-4 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20">
            Configurar Chave API
          </button>
          <button onClick={handleStartDemo} className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-xl font-medium transition-all text-gray-400 border border-white/5">
            Continuar no Modo Demo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black tracking-tight">Estúdio de Produção</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          "Você descreve. O vídeo acontece exatamente assim."
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Lado Esquerdo: Input e Interpretação */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-bold uppercase tracking-widest text-gray-500">Sua Instrução</label>
            <div className="relative group">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Menina andando na rua à noite, chuva fraca, clima triste, câmera lenta, trilha suave."
                className="w-full h-40 bg-white/5 border border-white/10 rounded-2xl p-6 focus:outline-none focus:border-purple-500/50 transition-all resize-none text-lg"
              />
              {!state.interpretation && (
                <button
                  onClick={handleAnalyze}
                  disabled={!prompt || state.analyzing}
                  className="absolute bottom-4 right-4 px-6 py-2 bg-purple-600 rounded-full font-bold text-sm hover:scale-105 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {state.analyzing ? 'Analisando...' : 'Interpretar Cena'}
                </button>
              )}
            </div>
          </div>

          {state.interpretation && (
            <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold uppercase tracking-widest text-purple-400">Elementos da Cena</label>
                <button onClick={() => setState(s => ({...s, interpretation: null}))} className="text-xs text-gray-500 hover:text-white underline">Refazer tudo</button>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {(Object.entries(state.interpretation) as [keyof VideoInterpretation, string][]).map(([key, value]) => (
                  <div key={key} className="glass p-4 rounded-xl space-y-2 group">
                    <div className="flex justify-between">
                      <span className="text-[10px] font-bold text-gray-500 uppercase">{key}</span>
                      <i className="fa-solid fa-pen text-[10px] opacity-0 group-hover:opacity-40"></i>
                    </div>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => updatePart(key, e.target.value)}
                      className="bg-transparent w-full text-sm border-none focus:ring-0 p-0 text-white"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center gap-4 cursor-pointer hover:bg-white/5 transition-all overflow-hidden"
                >
                  {selectedImage ? (
                    <img src={selectedImage} alt="Referência" className="w-full h-full object-cover" />
                  ) : (
                    <><i className="fa-solid fa-camera text-gray-500"></i><span className="text-xs text-gray-500">Adicionar Imagem de Referência</span></>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setSelectedImage(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }} accept="image/*" className="hidden" />

                <button
                  onClick={handleGenerate}
                  disabled={state.loading}
                  className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl font-black text-lg hover:shadow-2xl hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-3"
                >
                  {state.loading ? (
                    <><i className="fa-solid fa-circle-notch animate-spin"></i> {state.status}</>
                  ) : (
                    <><i className="fa-solid fa-film"></i> GERAR VÍDEO AGORA</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Lado Direito: Preview */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="aspect-video bg-white/2 rounded-[2.5rem] border border-white/5 overflow-hidden flex items-center justify-center relative shadow-inner">
            {state.resultUrl ? (
              <video src={state.resultUrl} controls autoPlay loop className="w-full h-full object-contain" />
            ) : (
              <div className="text-center space-y-6 max-w-xs opacity-40">
                {state.loading ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto"></div>
                    <p className="text-xs font-bold uppercase tracking-tighter">Vídeo gerado conforme sua descrição</p>
                  </div>
                ) : (
                  <>
                    <i className="fa-solid fa-clapperboard text-6xl"></i>
                    <p className="text-sm font-medium">Aguardando sua descrição para iniciar a renderização cinematográfica.</p>
                  </>
                )}
              </div>
            )}
          </div>

          {state.resultUrl && (
            <div className="flex gap-4 animate-in slide-in-from-bottom-4 duration-500">
              <button
                onClick={downloadVideo}
                className="flex-grow py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                <i className="fa-solid fa-download"></i> Baixar Vídeo (MP4)
              </button>
              <button
                onClick={() => {
                  setState(prev => ({ ...prev, resultUrl: null }));
                }}
                className="px-6 py-4 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded-2xl transition-all"
              >
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          )}
          
          {state.error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl text-center">
              {state.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoTool;

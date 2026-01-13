
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StreamCard } from './components/StreamCard';

interface StreamInput {
  id: string;
  url: string;
  platform: 'twitch' | 'youtube' | 'trovo' | 'kick' | '';
}

const App: React.FC = () => {
  const [streamInputs, setStreamInputs] = useState<StreamInput[]>(() => {
    const saved = localStorage.getItem('multiwatch_inputs');
    return saved ? JSON.parse(saved) : [
      { id: '1', url: '', platform: '' },
      { id: '2', url: '', platform: '' },
      { id: '3', url: '', platform: '' },
      { id: '4', url: '', platform: '' },
    ];
  });
  
  const [isStarted, setIsStarted] = useState(false);
  const [isBotActive, setIsBotActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Salvar inputs sempre que mudarem
  useEffect(() => {
    localStorage.setItem('multiwatch_inputs', JSON.stringify(streamInputs));
  }, [streamInputs]);

  const isValidInput = (input: string, platform: string): boolean => {
    const val = input.trim();
    if (!val) return true;
    
    if (platform === 'youtube') {
      return val.includes('youtube.com') || val.includes('youtu.be') || val.length > 5;
    }
    if (platform === 'twitch') {
      return val.includes('twitch.tv') || (!val.includes('.') && val.length > 2);
    }
    if (platform === 'kick') {
      return val.includes('kick.com') || (!val.includes('.') && val.length > 2);
    }
    if (platform === 'trovo') {
      return val.includes('trovo.live') || (!val.includes('.') && val.length > 2);
    }
    return val.length > 2;
  };

  const normalizeUrl = (input: string, platform: string): string => {
    let url = input.trim();
    if (!url) return '';
    const currentDomain = window.location.hostname;
    // Importante: O YouTube exige que a origem seja passada para o embed funcionar em alguns casos
    const origin = window.location.origin;

    try {
      if (platform === 'youtube' || url.includes('youtube.com') || url.includes('youtu.be')) {
        let videoId = '';
        
        if (url.includes('watch?v=')) {
          videoId = new URL(url).searchParams.get('v') || '';
        } else if (url.includes('youtu.be/')) {
          videoId = url.split('/').pop()?.split('?')[0] || '';
        } else if (url.includes('youtube.com/live/')) {
          videoId = url.split('/live/').pop()?.split('?')[0] || '';
        } else if (url.includes('youtube.com/embed/')) {
          videoId = url.split('/embed/').pop()?.split('?')[0] || '';
        } else if (!url.includes('/')) {
          videoId = url;
        }

        if (videoId) {
          // Adicionamos parâmetros para garantir autoplay e bypass de algumas restrições
          return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&enablejsapi=1&rel=0&origin=${encodeURIComponent(origin)}`;
        }
      }

      if (platform === 'twitch' || url.includes('twitch.tv/')) {
        const channel = url.includes('/') ? url.split('/').filter(Boolean).pop() : url;
        return `https://player.twitch.tv/?channel=${channel}&parent=${currentDomain}&muted=true&autoplay=true`;
      }

      if (platform === 'kick' || url.includes('kick.com/')) {
        const channel = url.includes('/') ? url.split('/').filter(Boolean).pop() : url;
        return `https://player.kick.com/${channel}?muted=true&autoplay=true`;
      }

      if (platform === 'trovo' || url.includes('trovo.live/')) {
        const channel = url.includes('/') ? url.split('/').filter(Boolean).pop() : url;
        return `https://trovo.live/embed/${channel}`;
      }
    } catch (e) {
      console.warn("URL Error", e);
    }
    return url;
  };

  const handleInputChange = (id: string, value: string) => {
    setStreamInputs(prev => prev.map(input => input.id === id ? { ...input, url: value } : input));
  };

  const handlePlatformSelect = (id: string, platform: 'twitch' | 'youtube' | 'trovo' | 'kick') => {
    setStreamInputs(prev => prev.map(input => input.id === id ? { ...input, platform } : input));
  };

  const activeStreams = useMemo(() => {
    return streamInputs
      .filter(input => input.url.trim() !== '' && isValidInput(input.url, input.platform))
      .map(input => ({
        nome: input.url,
        url: normalizeUrl(input.url, input.platform)
      }));
  }, [streamInputs]);

  useEffect(() => {
    if (isBotActive && activeStreams.length > 0 && !isStarted && !isScanning) {
      setIsScanning(true);
      setTimeout(() => {
        setIsStarted(true);
        setIsScanning(false);
      }, 2000);
    }
  }, [isBotActive, activeStreams, isStarted, isScanning]);

  const getGridCols = () => {
    const count = activeStreams.length;
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 6) return 'grid-cols-3';
    return 'grid-cols-4';
  };

  const returnToHome = () => {
    setIsStarted(false);
    setIsBotActive(false);
  };

  if (isStarted) {
    return (
      <div className="flex flex-col h-screen bg-black">
        <header className="p-2 bg-[#0d1117] border-b border-white/5 flex justify-between items-center px-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={returnToHome}
              className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors group"
              title="Voltar para o Início"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </button>
            <h1 className="text-sm font-black italic text-cyan-500 tracking-tighter hidden sm:block">MULTIWATCH</h1>
            {isBotActive && (
              <span className="flex items-center gap-2 text-[10px] text-green-400 font-bold animate-pulse">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span> BOT ATIVO
              </span>
            )}
          </div>
          
          <button 
            onClick={returnToHome}
            className="flex items-center gap-2 bg-[#e91e63] hover:bg-[#d81b60] px-4 py-1.5 rounded text-[10px] uppercase font-black text-white transition-all shadow-lg active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Sair do Mosaico
          </button>
        </header>
        <main className="flex-1 p-1">
           <div className={`grid gap-1 h-full ${getGridCols()}`}>
            {activeStreams.map((stream, idx) => (
              <StreamCard key={idx} url={stream.url} nome={stream.nome} />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col items-center py-12 px-4 text-white">
      {isScanning && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-cyan-400 font-black italic animate-pulse uppercase tracking-widest text-lg">Bot: Sincronizando Mosaico Inteligente...</p>
          <p className="text-slate-400 text-sm mt-2">Corrigindo links e otimizando players...</p>
        </div>
      )}

      <div className="flex flex-col items-center mb-12 text-center">
        <h1 className="text-4xl font-black italic text-cyan-500 tracking-tighter mb-2">MULTIWATCH</h1>
        <p className="text-slate-500 text-xs uppercase tracking-[0.3em] font-bold">Monitor de Stream Múltiplo</p>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {streamInputs.map((input) => {
          const valid = isValidInput(input.url, input.platform);
          return (
            <div key={input.id} className={`bg-[#1a73e8] rounded-xl p-6 relative shadow-2xl border transition-all duration-300 ${!valid ? 'border-red-500 ring-4 ring-red-500/20' : 'border-white/10'}`}>
               <button 
                onClick={() => setStreamInputs(prev => prev.filter(i => i.id !== input.id))}
                className="absolute top-2 right-2 text-white/20 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="ID do Canal ou URL Completa"
                  value={input.url}
                  onChange={(e) => handleInputChange(input.id, e.target.value)}
                  className={`w-full bg-white text-slate-900 p-3 rounded-md text-sm mb-6 outline-none focus:ring-4 font-medium pr-10 ${!valid ? 'focus:ring-red-400 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'focus:ring-blue-400/50'}`}
                />
                {!valid && input.url && (
                  <div className="absolute top-3 right-3 text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-3">
                {['twitch', 'youtube', 'trovo', 'kick'].map(p => (
                  <button
                    key={p}
                    onClick={() => handlePlatformSelect(input.id, p as any)}
                    className={`bg-[#cbd5e1] hover:bg-white text-slate-700 py-2.5 rounded-md flex flex-col items-center justify-center transition-all border-b-4 border-slate-400 active:border-b-0 active:translate-y-1 ${input.platform === p ? 'bg-white ring-2 ring-yellow-400 border-yellow-500' : ''}`}
                  >
                    <img src={`https://www.google.com/s2/favicons?domain=${p === 'kick' ? 'kick.com' : p + '.com'}&sz=32`} alt={p} className="h-5 w-5 mb-1" />
                    <span className="text-[10px] font-black uppercase tracking-tight">{p}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 justify-center items-center mb-20">
        <button 
          onClick={() => {
            const newId = Date.now().toString();
            setStreamInputs([...streamInputs, { id: newId, url: '', platform: '' }]);
          }}
          className="px-6 py-3 font-black text-white uppercase text-sm hover:text-cyan-400 transition-colors flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
          </svg>
          Add Slot
        </button>

        <button 
          onClick={() => setIsBotActive(!isBotActive)}
          className={`flex items-center gap-3 px-8 py-3 rounded-md font-black text-white transition-all shadow-xl uppercase tracking-widest border-2 ${isBotActive ? 'bg-green-600 border-green-400 animate-pulse' : 'bg-slate-800 border-slate-600'}`}
        >
          <span className={`w-3 h-3 rounded-full ${isBotActive ? 'bg-white' : 'bg-slate-500'}`}></span>
          {isBotActive ? 'BOT ON' : 'BOT OFF'}
        </button>

        <button 
          onClick={() => setIsStarted(true)}
          disabled={activeStreams.length === 0}
          className="px-16 py-3 bg-[#e91e63] hover:bg-[#d81b60] rounded-md font-black text-white transition-all shadow-xl active:scale-95 uppercase tracking-widest text-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Start Manual
        </button>
      </div>

      <div className="w-full max-w-6xl text-center border-t border-white/5 pt-12">
        <div className="inline-block bg-cyan-900/10 border border-cyan-500/20 p-6 rounded-2xl backdrop-blur-sm">
          <h2 className="text-xl font-black text-cyan-400 italic mb-2 uppercase tracking-tighter">Nota sobre o YouTube</h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Alguns vídeos do YouTube podem ter a incorporação desativada pelo autor. Se o erro persistir, 
            tente usar o <b>ID do vídeo</b> (ex: <i>jfKfPfyJRdk</i>) diretamente no campo de texto selecionando a plataforma YouTube.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;

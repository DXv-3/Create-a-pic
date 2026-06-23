
import React, { useState, useRef } from 'react';
import { Header } from './components/Header';
import { CharacterLocker } from './components/CharacterLocker';
import { StepCard } from './components/StepCard';
import { AnimatedDashedBox } from './components/AnimatedDashedBox';
import { GeminiVideoService } from './services/geminiService';
import { Character, Preset, GenerationStatus, VideoResult } from './types';
import { PRESETS } from './constants';
// Added PlusIcon to imports to fix error on line 291
import { CameraIcon, PlayIcon, PlusIcon } from './components/ui/Icons';

const POPCORN_CONFIG = [
  { d: 0.1, r: -15, x: -2, y: -15 }, { d: 0.3, r: 12, x: 5, y: -18 }, { d: 0.0, r: -5, x: -3, y: -12 }, { d: 0.2, r: 20, x: 2, y: -16 }, { d: 0.4, r: -10, x: -5, y: -14 },
  { d: 0.0, r: 0, x: 0, y: 0 },
  { d: 0.15, r: 15, x: 3, y: -19 }, { d: 0.35, r: -22, x: -4, y: -13 }, { d: 0.05, r: 8, x: 1, y: -17 }, { d: 0.25, r: -18, x: -6, y: -11 }, { d: 0.45, r: 10, x: 4, y: -15 }, { d: 0.1, r: -5, x: 2, y: -20 }, { d: 0.3, r: 25, x: -2, y: -16 }, { d: 0.2, r: -12, x: 5, y: -14 }, { d: 0.4, r: 5, x: -3, y: -18 }, { d: 0.15, r: -20, x: -1, y: -12 }
];

const App: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<Preset>(PRESETS[0]);
  const [uploadImage, setUploadImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("");
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [history, setHistory] = useState<VideoResult[]>([]);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlusClicked, setIsPlusClicked] = useState(false);
  const [isPopcornPopping, setIsPopcornPopping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const service = GeminiVideoService.getInstance();

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUploadImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddCharacterData = (image: string, existingId?: string) => {
    if (existingId) {
      setCharacters(prev => prev.map(c => {
        if (c.id === existingId) {
          // Max 3 images for Gemini reference
          const newImages = [image, ...c.images].slice(0, 3);
          const updated = { ...c, images: newImages };
          if (selectedCharacter?.id === existingId) setSelectedCharacter(updated);
          return updated;
        }
        return c;
      }));
    } else {
      const newChar: Character = {
        id: Date.now().toString(),
        name: `Cast ${characters.length + 1}`,
        images: [image]
      };
      setCharacters([...characters, newChar]);
      setSelectedCharacter(newChar);
    }
  };

  const handleGenerateClick = () => {
    setIsPopcornPopping(true);
    setTimeout(() => {
        setIsPopcornPopping(false);
        handleGenerate();
    }, 800);
  };

  const handleGenerate = async () => {
    setStatus('authorizing');
    setError(null);

    try {
      const isAuthed = await service.checkAuth();
      if (!isAuthed) {
        await service.openAuth();
      }

      setStatus('generating');
      
      const finalPrompt = `${prompt} ${selectedPreset.promptSuffix}`.trim();
      // Use character images for consistency (up to 3)
      const referenceImages = selectedCharacter ? selectedCharacter.images : undefined;
      
      const videoUrl = await service.generateVideo(
        finalPrompt, 
        uploadImage || undefined,
        referenceImages,
        selectedPreset.motionConfig
      );

      const result: VideoResult = {
        url: videoUrl,
        prompt: finalPrompt,
        timestamp: Date.now()
      };

      setHistory([result, ...history]);
      setActiveVideo(videoUrl);
      setStatus('completed');
    } catch (err: any) {
      console.error(err);
      if (err.message === "AUTH_REQUIRED") {
        setError("API Key Selection Required. Please try again.");
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-black text-[#ccff00] tracking-[0.3em] uppercase">Higgsfield Studio</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none mb-4 uppercase">
            Create with <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#ff00ff] to-[#00ffff] animate-gradient-x" style={{ backgroundSize: '200% auto' }}>Absolute</span> Consistency
          </h1>
          <p className="text-white/40 text-lg max-w-2xl font-medium">
            Lock your character's likeness and apply cinematic camera presets with the next-gen Gemini Veo engine.
          </p>
        </div>

        <CharacterLocker 
          characters={characters} 
          selectedId={selectedCharacter?.id || null} 
          onSelect={setSelectedCharacter}
          onAdd={handleAddCharacterData}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          
          <StepCard 
            number={1} 
            title="Scene Anchor" 
            description="Upload a starting frame or use a locked character profile."
            isActive={status === 'idle'}
            isCompleted={!!uploadImage || !!selectedCharacter}
          >
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleUploadImage} />
            <AnimatedDashedBox
              onClick={() => fileInputRef.current?.click()}
              rx={12}
              hideBorder={!!uploadImage}
              className={`aspect-video rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all overflow-hidden ${
                uploadImage ? 'border-none' : ''
              }`}
            >
              {uploadImage ? (
                <img src={uploadImage} className="w-full h-full object-cover relative z-20" alt="Source" referrerPolicy="no-referrer" />
              ) : (
                <div className="flex flex-col items-center gap-3 relative z-20">
                  <div className="w-12 h-12 rounded-2xl bg-[#ccff00]/10 flex items-center justify-center text-[#ccff00]">
                    <CameraIcon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-black text-white/40 uppercase">Upload Reference Frame</span>
                </div>
              )}
            </AnimatedDashedBox>
            {selectedCharacter && (
              <div className="mt-4 flex items-center justify-between px-3 py-2 rounded-lg bg-[#ccff00]/5 border border-[#ccff00]/20">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-[#ccff00]/30">
                        <img src={selectedCharacter.images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-[10px] font-bold text-[#ccff00] uppercase tracking-wider">{selectedCharacter.name}</span>
                </div>
                <div className="text-[9px] font-black text-[#ccff00]/40 uppercase tracking-tighter">
                    {selectedCharacter.images.length} Ref Photos
                </div>
              </div>
            )}
          </StepCard>

          <StepCard 
            number={2} 
            title="Cinematography" 
            description="Select a motion preset and refine your vision."
            isActive={status === 'idle'}
            isCompleted={!!selectedPreset}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPreset(p)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPreset.id === p.id 
                        ? 'border-[#ccff00] bg-[#ccff00]/5' 
                        : 'border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="text-[11px] font-black uppercase tracking-tight mb-0.5">{p.label}</div>
                    <div className="text-[9px] text-white/40 uppercase font-black">{p.motionConfig.aspectRatio} • {p.motionConfig.resolution}</div>
                  </button>
                ))}
              </div>
              <textarea 
                placeholder="What is happening in the scene? (e.g. Walking through a neon forest...)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-black border border-white/5 rounded-xl p-4 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#ccff00]/30 min-h-[100px] resize-none leading-relaxed"
              />
            </div>
          </StepCard>

          <StepCard 
            number={3} 
            title="Final Render" 
            description="Preview your generated AI cinematography."
            isActive={status !== 'idle'}
          >
            <div className="aspect-video bg-black rounded-xl flex items-center justify-center relative overflow-hidden">
              {status === 'generating' || status === 'authorizing' ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-16 h-16">
                      <div className="absolute inset-0 border-4 border-[#ccff00]/10 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-t-[#ccff00] rounded-full animate-spin"></div>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-black text-[#ccff00] animate-pulse uppercase tracking-[0.2em]">
                        {status === 'authorizing' ? 'Authenticating...' : 'Synthesizing Video...'}
                    </span>
                    <span className="text-[8px] text-white/30 uppercase font-bold">This may take 1-2 minutes</span>
                  </div>
                </div>
              ) : activeVideo ? (
                <video src={activeVideo} className="w-full h-full object-cover" controls autoPlay loop />
              ) : (
                <div className="flex flex-col items-center gap-3 opacity-20">
                  <PlayIcon className="w-10 h-10" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Awaiting Stage</span>
                </div>
              )}

              {error && (
                <div className="absolute inset-0 bg-red-950/95 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm">
                  <p className="text-xs text-red-200 font-bold mb-4 uppercase tracking-wider">{error}</p>
                  <button 
                    onClick={() => setStatus('idle')}
                    className="text-[10px] font-black bg-white/10 hover:bg-white/20 px-6 py-2 rounded-full uppercase tracking-widest transition-colors"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleGenerateClick}
              disabled={(status !== 'idle' && status !== 'error' && status !== 'completed') || isPopcornPopping}
              className="w-full mt-6 py-5 rounded-2xl bg-[#ccff00] hover-swoosh disabled:bg-white/5 disabled:hover:bg-white/5 disabled:text-white/20 text-black font-black text-sm tracking-[0.1em] transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-[0_10px_30px_rgba(204,255,0,0.2)] group overflow-hidden relative"
            >
              {(status === 'generating' && !isPopcornPopping) ? 'RENDERING...' : (
                <div className="flex gap-[1px]">
                  {"START GENERATION".split('').map((letter, index) => {
                    const conf = POPCORN_CONFIG[index] || {d:0, r:0, x:0, y:0};
                    const styleProps = isPopcornPopping ? {
                      '--pop-d': `${conf.d}s`,
                      '--pop-x': `${conf.x}px`,
                      '--pop-y': `${conf.y}px`,
                      '--pop-r': `${conf.r}deg`,
                    } as React.CSSProperties : {};
                    return (
                        <span 
                            key={index} 
                            className={`${letter === ' ' ? 'w-2' : ''} ${isPopcornPopping && letter !== ' ' ? 'animate-popcorn' : 'pop-4d'} relative z-10`}
                            style={{ ...styleProps, transitionDelay: isPopcornPopping ? '0ms' : `${index * 5}ms` }}
                        >
                            {letter}
                        </span>
                    );
                  })}
                </div>
              )}
              {status === 'idle' && !isPopcornPopping && <PlayIcon className="w-4 h-4 pop-4d relative z-10" />}
            </button>
          </StepCard>
        </div>

        {history.length > 0 && (
          <div className="mb-32">
            <h2 className="text-sm font-black mb-6 flex items-center gap-3 tracking-[0.2em] text-white/40">
              <div className="w-1.5 h-1.5 rounded-full bg-[#ccff00]"></div>
              RECENT CAPTURES
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {history.map((vid, i) => (
                <div 
                  key={i} 
                  className="group relative aspect-video rounded-xl bg-white/5 border border-white/5 overflow-hidden cursor-pointer hover:border-[#ccff00]/40 transition-all"
                  onClick={() => setActiveVideo(vid.url)}
                >
                  <video src={vid.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" muted />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-[#ccff00] flex items-center justify-center text-black">
                        <PlayIcon className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <div className="fixed bottom-0 left-0 w-full flex justify-center pb-8 px-4 z-50 pointer-events-none">
        <div className="bg-[#111111]/95 backdrop-blur-2xl border border-white/10 p-2.5 rounded-[2.5rem] flex items-center gap-1 shadow-2xl pointer-events-auto">
          <NavItem label="Explore" />
          <NavItem label="Cast" active />
          <div 
            onClick={() => {
                setIsPlusClicked(true);
                setTimeout(() => setIsPlusClicked(false), 500);
            }}
            className={`mx-3 p-4 bg-[#ccff00] rounded-3xl text-black cursor-pointer shadow-[0_0_30px_rgba(204,255,0,0.4)] transition-all ${isPlusClicked ? 'burst-away' : 'hover:scale-110'}`}>
            <PlusIcon className={`w-6 h-6 transition-transform duration-500 ${isPlusClicked ? '' : 'hover:rotate-180'}`} />
          </div>
          <NavItem label="Library" />
          <NavItem label="Profile" />
        </div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ label: string; active?: boolean }> = ({ label, active }) => (
  <button className={`px-5 py-3 text-[10px] font-black uppercase tracking-widest rounded-[1.5rem] transition-all ${
    active ? 'text-white bg-white/5' : 'text-white/30 hover:text-white/60'
  }`}>
    {label}
  </button>
);

export default App;

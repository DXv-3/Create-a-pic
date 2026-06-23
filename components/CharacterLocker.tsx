
import React, { useRef, useState } from 'react';
import { PlusIcon, LockIcon, CheckIcon, CameraIcon } from './ui/Icons';
import { Character } from '../types';
import { ACCENT_COLOR } from '../constants';
import { AnimatedDashedBox } from './AnimatedDashedBox';

interface CharacterLockerProps {
  characters: Character[];
  selectedId: string | null;
  onSelect: (char: Character | null) => void;
  onAdd: (base64: string, existingId?: string) => void;
}

export const CharacterLocker: React.FC<CharacterLockerProps> = ({ 
  characters, 
  selectedId, 
  onSelect, 
  onAdd 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onAdd(reader.result as string, selectedId || undefined);
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      setShowCamera(true);
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    setStream(null);
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvas.toDataURL('image/png');
      onAdd(base64, selectedId || undefined);
      stopCamera();
    }
  };

  return (
    <div className="w-full bg-[#111111]/80 backdrop-blur-lg border border-white/5 rounded-2xl p-5 mb-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#ccff00]/10">
            <LockIcon className="w-4 h-4" style={{ color: ACCENT_COLOR }} />
          </div>
          <h2 className="text-lg font-bold tracking-tight">Character Locker</h2>
        </div>
        <div className="flex gap-2">
            <button 
              onClick={startCamera}
              className="text-[10px] font-bold uppercase tracking-widest text-white/50 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 flex items-center gap-2"
            >
              <CameraIcon className="w-3 h-3" />
              Capture Self
            </button>
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 px-3 py-1.5 rounded-lg border border-white/10">
              Consistency v1.2
            </div>
        </div>
      </div>

      {showCamera && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6">
          <div className="relative w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden bg-white/5 border border-white/10">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-8 flex justify-center gap-6">
              <button onClick={stopCamera} className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
                <span className="text-xl">✕</span>
              </button>
              <button onClick={capturePhoto} className="w-14 h-14 rounded-full bg-[#ccff00] flex items-center justify-center shadow-[0_0_30px_rgba(204,255,0,0.5)]">
                <div className="w-10 h-10 rounded-full border-4 border-black/20"></div>
              </button>
            </div>
          </div>
          <p className="mt-6 text-white/40 text-sm font-medium">Center your face for optimal consistency</p>
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
        
        <AnimatedDashedBox 
          onClick={() => fileInputRef.current?.click()}
          rx={12}
          className="flex-shrink-0 w-24 h-32 rounded-xl flex flex-col items-center justify-center gap-2 group cursor-pointer hover:bg-white/5 transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#ccff00] group-hover:text-black transition-colors relative z-20">
            <PlusIcon className="w-5 h-5" />
          </div>
          <span className="text-[11px] text-white/40 font-bold uppercase relative z-20">Add {selectedId ? 'Ref' : 'Cast'}</span>
        </AnimatedDashedBox>

        {characters.map((char) => {
          const isSelected = selectedId === char.id;
          return (
            <div key={char.id} className="relative flex-shrink-0">
                <button
                onClick={() => onSelect(isSelected ? null : char)}
                className={`w-24 h-32 rounded-xl relative transition-all duration-300 overflow-hidden ${
                    isSelected ? 'ring-2 ring-[#ccff00] scale-105 z-10' : 'opacity-60 hover:opacity-100'
                }`}
                >
                <img src={char.images[0]} alt={char.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                    <span className="text-[10px] font-bold block text-center truncate">{char.name}</span>
                    <div className="flex justify-center gap-0.5 mt-1">
                        {char.images.map((_, idx) => (
                            <div key={idx} className="w-1 h-1 rounded-full bg-white/40"></div>
                        ))}
                    </div>
                </div>
                {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-[#ccff00] rounded-full flex items-center justify-center shadow-lg">
                    <CheckIcon className="w-4 h-4 text-black" />
                    </div>
                )}
                </button>
                {isSelected && char.images.length > 1 && (
                    <div className="absolute -bottom-2 -right-2 bg-black border border-white/10 rounded-md px-1.5 py-0.5 text-[8px] font-black text-[#ccff00] z-20">
                        {char.images.length} FRAMES
                    </div>
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
};


import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full border-b border-white/5 bg-[#0a0a0a]/50 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <span className="text-black font-black text-sm">H</span>
          </div>
          <span className="font-black text-xl tracking-tighter uppercase">Higgsfield</span>
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6 text-[11px] font-bold tracking-widest text-white/50 uppercase">
            <a href="#" className="hover:text-[#ccff00] transition-colors">Pricing</a>
            <a href="#" className="hover:text-[#ccff00] transition-colors">VFX Library</a>
            <a href="#" className="hover:text-[#ccff00] transition-colors">About</a>
          </nav>
          
          <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>
          
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-black leading-none mb-1">PERSONAL</div>
              <div className="text-[9px] text-white/30 font-bold">128 Credits</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border border-white/10"></div>
          </div>
        </div>
      </div>
    </header>
  );
};

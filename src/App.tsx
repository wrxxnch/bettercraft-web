import React, { useState } from 'react';
import MinetestGame from './components/MinetestGame';
import { motion, AnimatePresence } from 'motion/react';
import { Github, Globe, Terminal, Info } from 'lucide-react';

export default function App() {
  const [isGameRunning, setIsGameRunning] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
      {/* Header */}
      {!isGameRunning && (
        <header className="fixed top-0 left-0 w-full z-50 px-6 py-6 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-900/20">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">BetterCraft Web</h1>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">WASM Edition</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com/wrxxnch/luanti-bettercraft" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-all"
              title="GitHub Repository"
            >
              <Github className="w-5 h-5" />
            </a>
            <button className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-all" title="Controls Info">
              <Info className="w-5 h-5" />
            </button>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 flex flex-col ${isGameRunning ? 'h-screen' : 'pt-24'}`}>
        <div className={`flex-1 relative ${isGameRunning ? 'w-full' : 'max-w-6xl mx-auto w-full p-6'}`}>
          <div className={`w-full h-full rounded-2xl overflow-hidden border border-zinc-900 bg-black shadow-2xl transition-all duration-700 ${isGameRunning ? 'rounded-none border-none' : 'aspect-video'}`}>
            <MinetestGame onStart={() => setIsGameRunning(true)} />
          </div>
          
          {!isGameRunning && (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
              <div className="p-6 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Terminal className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">WASM Powered</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Running the full Luanti (Minetest) engine directly in your browser using high-performance WebAssembly.
                </p>
              </div>

              <div className="p-6 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Globe className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">BetterCraft Game</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  A custom Luanti game experience featuring enhanced gameplay mechanics and a unique world.
                </p>
              </div>

              <div className="p-6 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Github className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">Open Source</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Built on the open source Minetest engine and paradust7's community-driven WASM port.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      {!isGameRunning && (
        <footer className="py-8 px-6 border-t border-zinc-900 text-center">
          <p className="text-zinc-500 text-sm">
            Powered by <span className="text-emerald-500 font-semibold">Minetest-WASM</span> by paradust7
          </p>
        </footer>
      )}

      {/* Game Overlay (Controls) */}
      <AnimatePresence>
        {isGameRunning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-zinc-950/80 backdrop-blur-md border border-zinc-800 rounded-full flex items-center gap-8 text-xs font-medium text-zinc-400 pointer-events-none"
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-zinc-800 rounded text-zinc-200">WASD</span> Movement
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-zinc-800 rounded text-zinc-200">SPACE</span> Jump
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-zinc-800 rounded text-zinc-200">ESC</span> Menu / Release Mouse
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-zinc-800 rounded text-zinc-200">CLICK</span> Interact
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

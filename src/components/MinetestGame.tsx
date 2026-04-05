import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Play, Download, AlertCircle } from 'lucide-react';

const MINETEST_JS_URL = 'https://paradust7.github.io/minetest-wasm/minetest.js';
const MINETEST_WASM_URL = 'https://paradust7.github.io/minetest-wasm/minetest.wasm';
const MINETEST_DATA_URL = 'https://paradust7.github.io/minetest-wasm/minetest.data';
const GAME_ZIP_URL = '/api/game-zip';

interface MinetestGameProps {
  onStart?: () => void;
}

export default function MinetestGame({ onStart }: MinetestGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'extracting' | 'ready' | 'running' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const moduleRef = useRef<any>(null);

  const startLoading = async () => {
    setStatus('loading');
    setProgress(0);
    try {
      // 1. Fetch the game zip
      setProgress(10);
      const zipResponse = await fetch(GAME_ZIP_URL);
      if (!zipResponse.ok) throw new Error('Failed to download game files');
      const zipBlob = await zipResponse.blob();
      
      setStatus('extracting');
      setProgress(60);
      const zip = await JSZip.loadAsync(zipBlob);
      
      // 3. Initialize Emscripten Module
      setStatus('ready');
      setProgress(100);
      
      // We'll start the game when the user clicks "Play"
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'An unknown error occurred');
    }
  };

  const startGame = async () => {
    if (status !== 'ready') return;
    setStatus('running');
    onStart?.();

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Emscripten Module configuration
    const Module = {
      canvas: canvas,
      print: (text: string) => console.log('Minetest:', text),
      printErr: (text: string) => console.error('Minetest Error:', text),
      locateFile: (path: string) => {
        if (path.endsWith('.wasm')) return MINETEST_WASM_URL;
        if (path.endsWith('.data')) return MINETEST_DATA_URL;
        return path;
      },
      preRun: [
        async () => {
          const FS = (window as any).FS;
          console.log('Preparing filesystem...');
          
          try {
            // Create directory structure
            FS.mkdirTree('/home/webuser/.minetest/games/bettercraft');
            
            // Extract game files from zip into FS
            const zipResponse = await fetch(GAME_ZIP_URL);
            const zipBlob = await zipResponse.blob();
            const zip = await JSZip.loadAsync(zipBlob);
            
            const rootFolder = Object.keys(zip.files).find(f => f.endsWith('luanti-bettercraft-main/')) || '';
            const gameFolder = `${rootFolder}games/bettercraft/`;
            
            const files = Object.keys(zip.files).filter(f => f.startsWith(gameFolder) && !zip.files[f].dir);
            
            console.log(`Extracting ${files.length} game files...`);
            
            for (const file of files) {
              const relativePath = file.replace(gameFolder, '');
              const content = await zip.files[file].async('uint8array');
              
              // Create subdirectories if needed
              const parts = relativePath.split('/');
              let currentPath = '/home/webuser/.minetest/games/bettercraft';
              for (let i = 0; i < parts.length - 1; i++) {
                currentPath += `/${parts[i]}`;
                try {
                  FS.mkdir(currentPath);
                } catch (e) {}
              }
              
              FS.writeFile(`/home/webuser/.minetest/games/bettercraft/${relativePath}`, content);
            }
            
            // Set default game to bettercraft
            FS.writeFile('/home/webuser/.minetest/minetest.conf', 'default_game = bettercraft\n');
            console.log('Filesystem ready!');
          } catch (e) {
            console.error('FS Error:', e);
          }
        }
      ],
      postRun: () => {
        console.log('Minetest started!');
      },
      arguments: ['--gameid', 'bettercraft']
    };

    (window as any).Module = Module;

    // Load Minetest WASM script if not already loaded
    if (!document.getElementById('minetest-wasm-script')) {
      const script = document.createElement('script');
      script.id = 'minetest-wasm-script';
      script.src = MINETEST_JS_URL;
      script.async = true;
      document.body.appendChild(script);
    } else {
      // If script is already loaded, we might need to call the entry point
      if ((window as any).minetest) {
        (window as any).minetest(Module);
      } else {
        // Fallback: reload script if it doesn't export a function
        const oldScript = document.getElementById('minetest-wasm-script');
        oldScript?.remove();
        const script = document.createElement('script');
        script.id = 'minetest-wasm-script';
        script.src = MINETEST_JS_URL;
        script.async = true;
        document.body.appendChild(script);
      }
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 overflow-hidden">
      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center gap-6 text-center"
          >
            <div className="w-24 h-24 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800 shadow-2xl">
              <Download className="w-10 h-10 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">BetterCraft Web</h2>
              <p className="text-zinc-400 mt-2 max-w-md">
                Prepare to launch the BetterCraft game in your browser.
                This will download the game files and WASM engine.
              </p>
            </div>
            <button
              onClick={startLoading}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-semibold transition-all flex items-center gap-2 group"
            >
              Initialize Game
              <Play className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {(status === 'loading' || status === 'extracting') && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
            <div className="text-center">
              <p className="text-lg font-medium">
                {status === 'loading' ? 'Downloading engine...' : 'Extracting game files...'}
              </p>
              <div className="w-64 h-2 bg-zinc-900 rounded-full mt-4 overflow-hidden border border-zinc-800">
                <motion.div
                  className="h-full bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </motion.div>
        )}

        {status === 'ready' && (
          <motion.div
            key="ready"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20">
              <Play className="w-10 h-10 text-emerald-500 fill-emerald-500" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold">Ready to Play</h2>
              <p className="text-zinc-400 mt-1">BetterCraft is loaded and ready.</p>
            </div>
            <button
              onClick={startGame}
              className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-bold text-lg shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
            >
              Start BetterCraft
            </button>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 text-center max-w-md px-6"
          >
            <AlertCircle className="w-16 h-16 text-rose-500" />
            <div>
              <h2 className="text-xl font-bold text-rose-500">Initialization Failed</h2>
              <p className="text-zinc-400 mt-2">{errorMessage}</p>
            </div>
            <button
              onClick={() => setStatus('idle')}
              className="mt-4 text-zinc-400 hover:text-white underline underline-offset-4"
            >
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas
        ref={canvasRef}
        id="canvas"
        className={`w-full h-full bg-black ${status === 'running' ? 'block' : 'hidden'}`}
        onContextMenu={(e) => e.preventDefault()}
      />
      
      {status === 'running' && (
        <div className="absolute top-4 left-4 pointer-events-none opacity-50">
          <p className="text-xs font-mono text-emerald-500">BETTERCRAFT WASM RUNNING</p>
        </div>
      )}
    </div>
  );
}

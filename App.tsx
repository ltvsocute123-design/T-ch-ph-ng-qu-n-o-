
import React, { useState, useRef, useCallback } from 'react';
import { BackgroundType, ProcessingState } from './types';
import { processProductImage } from './services/gemini';

const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [bgType, setBgType] = useState<BackgroundType>(BackgroundType.WHITE);
  const [state, setState] = useState<ProcessingState>({
    isProcessing: false,
    error: null,
    resultUrl: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setState(prev => ({ ...prev, resultUrl: null, error: null }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (!sourceImage) return;

    setState({ isProcessing: true, error: null, resultUrl: null });

    try {
      const result = await processProductImage(sourceImage, prompt, bgType);
      setState({ isProcessing: false, error: null, resultUrl: result });
    } catch (error: any) {
      setState({ isProcessing: false, error: error.message, resultUrl: null });
    }
  };

  const handleDownload = () => {
    if (!state.resultUrl) return;
    const link = document.createElement('a');
    link.href = state.resultUrl;
    link.download = `polished-product-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setSourceImage(null);
    setPrompt('');
    setState({ isProcessing: false, error: null, resultUrl: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <header className="text-center mb-10 w-full">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-4">
          Product <span className="text-blue-600">Polisher</span> AI
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Transform your raw product photos into professional studio shots. 
          Auto-removes human parts and backgrounds.
        </p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-2 gap-10 w-full items-start">
        {/* Left Side: Controls */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-100 space-y-6">
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">Upload Product Image</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative cursor-pointer group flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all duration-300 min-h-[250px] ${
                sourceImage ? 'border-blue-200 bg-blue-50/20' : 'border-slate-300 hover:border-blue-400 bg-slate-50'
              }`}
            >
              {sourceImage ? (
                <img 
                  src={sourceImage} 
                  alt="Source" 
                  className="max-h-[300px] w-full object-contain rounded-lg p-2"
                />
              ) : (
                <div className="text-center p-6">
                  <svg className="mx-auto h-12 w-12 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <p className="mt-2 text-sm text-slate-500 font-medium">Click or drag to upload</p>
                  <p className="mt-1 text-xs text-slate-400">PNG, JPG, WebP up to 10MB</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
            {sourceImage && (
              <button 
                onClick={reset}
                className="text-xs font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Image
              </button>
            )}
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">Choose Background</label>
            <div className="flex gap-4">
              <button
                onClick={() => setBgType(BackgroundType.WHITE)}
                className={`flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all ${
                  bgType === BackgroundType.WHITE 
                    ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' 
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                White Studio
              </button>
              <button
                onClick={() => setBgType(BackgroundType.BLUE)}
                className={`flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all ${
                  bgType === BackgroundType.BLUE 
                    ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' 
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                Blue Studio
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Custom Prompt (Optional)
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Add soft shadows, make it look minimalist, enhance colors..."
              className="w-full rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-slate-700 placeholder:text-slate-400 min-h-[100px] border-2 p-3 transition-all"
            />
          </div>

          <button
            onClick={handleProcess}
            disabled={!sourceImage || state.isProcessing}
            className={`w-full py-4 px-6 rounded-xl font-bold text-white transition-all shadow-lg ${
              !sourceImage || state.isProcessing
                ? 'bg-slate-300 cursor-not-allowed shadow-none'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200 active:scale-[0.98]'
            }`}
          >
            {state.isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                AI is Polishing...
              </span>
            ) : 'Start AI Processing'}
          </button>
        </div>

        {/* Right Side: Result */}
        <div className="sticky top-10 flex flex-col gap-6 h-full">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-100 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-semibold text-slate-700">Polished Result</label>
              {state.resultUrl && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                  READY
                </span>
              )}
            </div>
            
            <div className="flex-1 bg-slate-50 rounded-xl border-2 border-slate-100 flex items-center justify-center overflow-hidden min-h-[400px]">
              {state.isProcessing ? (
                <div className="text-center space-y-4 px-10">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-slate-600 font-medium">Gemini is removing backgrounds and humans...</p>
                  <p className="text-xs text-slate-400">This usually takes about 10-20 seconds.</p>
                </div>
              ) : state.resultUrl ? (
                <img 
                  src={state.resultUrl} 
                  alt="Result" 
                  className="max-h-full max-w-full object-contain"
                />
              ) : state.error ? (
                <div className="text-center p-8 text-red-500">
                  <svg className="w-12 h-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="font-semibold">Oops! Something went wrong.</p>
                  <p className="text-sm opacity-80">{state.error}</p>
                </div>
              ) : (
                <div className="text-center text-slate-400 p-8">
                  <svg className="w-16 h-16 mx-auto mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="font-medium">Polished image will appear here</p>
                </div>
              )}
            </div>

            {state.resultUrl && (
              <button
                onClick={handleDownload}
                className="mt-6 w-full py-4 px-6 bg-slate-900 hover:bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Polished Image
              </button>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
            <h3 className="text-blue-800 text-sm font-bold flex items-center gap-2 mb-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Pro Tip
            </h3>
            <p className="text-blue-700 text-xs leading-relaxed">
              For best results, ensure the product is centered and well-lit. 
              The AI will automatically handle hands or people in the frame by removing them entirely!
            </p>
          </div>
        </div>
      </main>

      <footer className="mt-16 text-center text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} Product Polisher AI. Powered by Gemini 2.5 Flash Image.</p>
      </footer>
    </div>
  );
};

export default App;

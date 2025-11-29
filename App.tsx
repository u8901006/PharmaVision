import React, { useState } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisView from './components/AnalysisView';
import ResultsPanel from './components/ResultsPanel';
import { analyzeImage } from './services/geminiService';
import { AnalysisResult, AppState } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageSelected = async (file: File) => {
    // 1. Set Image Preview
    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    setImageFile(file);
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    // 2. Analyze
    try {
      const data = await analyzeImage(file);
      setResult(data);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      console.error("Analysis failed", err);
      setAppState(AppState.ERROR);
      setErrorMsg(err.message || "Failed to analyze image. Please try again.");
    }
  };

  const handleReset = () => {
    if (imageSrc) URL.revokeObjectURL(imageSrc);
    setImageSrc(null);
    setImageFile(null);
    setResult(null);
    setAppState(AppState.IDLE);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Notification */}
        {appState === AppState.ERROR && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700 animate-fadeIn">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{errorMsg}</span>
            <button onClick={() => setAppState(AppState.IDLE)} className="ml-auto text-xs underline hover:text-red-900">Dismiss</button>
          </div>
        )}

        {/* IDLE & ANALYZING State - Show Uploader (or Loading Overlay if analyzing) */}
        {(appState === AppState.IDLE || appState === AppState.ANALYZING) && !result && (
           <div className="h-full flex flex-col items-center justify-center min-h-[60vh]">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-3">
                  Automated Pill Counting
                </h2>
                <p className="text-slate-600 max-w-lg mx-auto">
                  Upload an image of loose pills. Our AI will detect individual units, providing a total count and confidence score instantly.
                </p>
              </div>
              <ImageUploader onImageSelected={handleImageSelected} isAnalyzing={appState === AppState.ANALYZING} />
           </div>
        )}

        {/* SUCCESS State - Show Dashboard */}
        {appState === AppState.SUCCESS && result && imageSrc && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] min-h-[600px]">
            
            {/* Left Col: Image View */}
            <div className="lg:col-span-8 h-full">
              <AnalysisView 
                imageSrc={imageSrc} 
                result={result} 
                onReset={handleReset} 
              />
            </div>

            {/* Right Col: Stats Panel */}
            <div className="lg:col-span-4 h-full">
              <ResultsPanel result={result} />
            </div>
            
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

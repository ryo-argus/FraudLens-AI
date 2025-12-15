
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { AnalysisResultView } from './components/AnalysisResult';
import { HistorySidebar } from './components/HistorySidebar';
import { readFileAsBase64 } from './utils/pdfUtils';
import { analyzeReport } from './services/geminiService';
import { AppState, AnalysisResult, HistoryItem } from './types';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3-pro-preview");
  
  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('fraudLensHistory');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (result: AnalysisResult, fileName: string) => {
    const newItem: HistoryItem = {
      ...result,
      id: Date.now().toString(),
      timestamp: Date.now(),
      fileName: fileName
    };

    const updatedHistory = [newItem, ...history].slice(0, 50); // Keep last 50 items
    setHistory(updatedHistory);
    localStorage.setItem('fraudLensHistory', JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('fraudLensHistory');
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setAnalysisResult(item);
    setAppState(AppState.COMPLETE);
    setIsHistoryOpen(false);
    setError("");
  };

  const handleFileSelect = async (file: File) => {
    try {
      setAppState(AppState.PROCESSING_PDF);
      setError("");

      // 1. Read PDF as base64 (no image conversion)
      const base64Pdf = await readFileAsBase64(file);
      
      if (!base64Pdf) {
        throw new Error("Could not read the PDF file.");
      }

      // 2. Send to Gemini
      setAppState(AppState.ANALYZING_AI);
      const result = await analyzeReport(base64Pdf, selectedModel);
      
      // 3. Show Results
      setAnalysisResult(result);
      setAppState(AppState.COMPLETE);

      // 4. Save to History
      saveToHistory(result, file.name);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setAnalysisResult(null);
    setError("");
  };

  const modelNames: Record<string, string> = {
    'gemini-3-pro-preview': 'Gemini 3.0 Pro (Preview)',
    'gemini-2.5-pro': 'Gemini 2.5 Pro',
    'gemini-2.5-flash': 'Gemini 2.5 Flash',
    'gemini-flash-lite-latest': 'Gemini Flash Lite',
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <Header 
        selectedModel={selectedModel} 
        onModelSelect={setSelectedModel} 
        onReset={resetApp}
        onToggleHistory={() => setIsHistoryOpen(true)}
      />

      <HistorySidebar 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        historyItems={history} 
        onSelect={handleHistorySelect}
        onClear={clearHistory}
      />

      <main className="relative">
        {/* Background Grid Effect */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10 opacity-20" />

        {appState === AppState.IDLE && (
          <div className="animate-fade-in-up">
            <div className="text-center mt-16 mb-8">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
                Detect Fraud with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">AI Precision</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Upload your AOE/COE investigation reports. Our Gemini-powered engine analyzes 
                inconsistencies, timelines, and testimonies to flag potential risks instantly.
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} error={error} />
            
            {/* Demo feature badges */}
            <div className="max-w-4xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
              {[
                { title: "Pattern Recognition", desc: "Identifies recurring fraud patterns across document narratives." },
                { title: "Multimodal Analysis", desc: "Reads PDF documents directly, analyzing text and layout context." },
                { title: "Risk Scoring", desc: "Quantifies claim legitimacy with granular severity indicators." }
              ].map((item, i) => (
                <div key={i} className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
                  <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(appState === AppState.PROCESSING_PDF || appState === AppState.ANALYZING_AI) && (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full"></div>
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin relative z-10" />
            </div>
            <h3 className="mt-8 text-2xl font-semibold text-white">
              {appState === AppState.PROCESSING_PDF ? "Reading Document..." : "Analyzing for Fraud Patterns..."}
            </h3>
            <p className="mt-2 text-slate-400">
              {appState === AppState.PROCESSING_PDF
                ? "Preparing PDF for Gemini analysis"
                : `${modelNames[selectedModel] || selectedModel} is auditing the report`}
            </p>
          </div>
        )}

        {appState === AppState.ERROR && (
           <div className="flex flex-col items-center justify-center h-[50vh]">
             <div className="bg-red-500/10 border border-red-500/50 p-8 rounded-2xl max-w-md text-center">
                <h3 className="text-xl font-bold text-red-400 mb-2">Analysis Failed</h3>
                <p className="text-slate-300 mb-6">{error}</p>
                <button onClick={resetApp} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors">
                  Try Again
                </button>
             </div>
           </div>
        )}

        {appState === AppState.COMPLETE && analysisResult && (
          <AnalysisResultView result={analysisResult} onReset={resetApp} />
        )}

      </main>
    </div>
  );
}

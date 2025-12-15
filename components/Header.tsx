
import React from 'react';
import { ShieldAlert, Eye, ChevronDown, History } from 'lucide-react';

interface HeaderProps {
  selectedModel: string;
  onModelSelect: (model: string) => void;
  onReset?: () => void;
  onToggleHistory: () => void;
}

export const Header: React.FC<HeaderProps> = ({ selectedModel, onModelSelect, onReset, onToggleHistory }) => {
  return (
    <header className="w-full border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div 
          className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" 
          onClick={onReset}
          role="button"
          tabIndex={0}
        >
          <div className="bg-white-600 p-2 rounded-lg">
            <img
              src="https://storage.googleapis.com/arguswest-logo/small-square-logo.png"
              alt="Argus West Logo"
              className="w-8 h-8 object-contain rounded-md border border-white/80"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">FraudLens <span className="text-blue-500">AI</span></h1>
            <p className="text-xs text-slate-400">AOE/COE Investigation Assistant</p>
          </div>
        </div>
        <div className="flex items-center space-x-4 md:space-x-6">
          <button 
            onClick={onToggleHistory}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2 group"
            title="View Analysis History"
          >
            <History className="w-5 h-5" />
            <span className="text-sm font-medium hidden sm:inline group-hover:text-slate-200">History</span>
          </button>

          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-300">
            <div className="flex items-center space-x-2 bg-slate-800 rounded-lg p-1 border border-slate-700 pl-3">
              <Eye className="w-4 h-4 text-emerald-500" />
              <div className="relative">
                <select 
                  value={selectedModel}
                  onChange={(e) => onModelSelect(e.target.value)}
                  className="appearance-none bg-transparent border-none text-slate-200 text-xs font-medium focus:ring-0 focus:outline-none cursor-pointer py-1 pl-2 pr-8"
                >
                  <option value="gemini-3-pro-preview">Gemini 3.0 Pro (Preview)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                  <option value="gemini-flash-lite-latest">Gemini Flash Lite</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <span className="px-2 py-1 rounded bg-slate-800/50 border border-slate-700/50 text-[10px] text-slate-500 font-mono">v1.2.0</span>
          </div>
        </div>
      </div>
    </header>
  );
};

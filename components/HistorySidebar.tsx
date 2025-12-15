
import React from 'react';
import { X, Trash2, FileText, Clock, ChevronRight, Search } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  historyItems: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  isOpen, 
  onClose, 
  historyItems, 
  onSelect, 
  onClear 
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredItems = historyItems.filter(item => 
    (item.claimantName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (item.claimNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    item.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskColor = (score: number) => {
    if (score < 30) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (score < 60) return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    if (score < 80) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`} 
        onClick={onClose}
      />

      {/* Sidebar */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-slate-900 border-l border-slate-800 z-[70] transform transition-transform duration-300 ease-out shadow-2xl ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 backdrop-blur">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              History
            </h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search & Controls */}
          <div className="p-4 border-b border-slate-800 bg-slate-900/50">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>
            
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{filteredItems.length} Reports</span>
              {historyItems.length > 0 && (
                <button 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to clear all history?')) {
                      onClear();
                    }
                  }}
                  className="flex items-center gap-1 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredItems.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No reports found</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className="group relative bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 hover:border-blue-500/30 rounded-xl p-4 cursor-pointer transition-all duration-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-slate-200 truncate">
                        {item.claimantName || 'Unknown Claimant'}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono truncate mb-1">
                        {item.claimNumber || 'No Claim #'}
                      </p>
                    </div>
                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(item.riskScore)}`}>
                      {item.riskScore}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <FileText className="w-3 h-3" />
                      <span className="truncate max-w-[120px]" title={item.fileName}>{item.fileName}</span>
                    </div>
                    <div className="text-[10px] text-slate-600">
                      {formatDate(item.timestamp)}
                    </div>
                  </div>

                  <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

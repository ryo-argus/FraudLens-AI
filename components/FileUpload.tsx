import React, { useCallback } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, error }) => {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        onFileSelect(file);
      } else {
        alert("Please upload a PDF file.");
      }
    }
  }, [onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 p-6">
      <div 
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center hover:border-blue-500 hover:bg-slate-800/50 transition-all duration-300 group cursor-pointer bg-slate-900"
      >
        <input 
          type="file" 
          accept="application/pdf" 
          onChange={handleChange} 
          className="hidden" 
          id="file-upload" 
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl shadow-black/20">
            <Upload className="w-10 h-10 text-blue-400 group-hover:text-blue-300" />
          </div>
          <h3 className="text-2xl font-semibold text-white mb-2">Upload AOE/COE Report</h3>
          <p className="text-slate-400 mb-6">Drag & drop your PDF here or click to browse</p>
          <div className="flex items-center space-x-2 text-xs text-slate-500 bg-slate-800/50 px-4 py-2 rounded-full">
            <FileText className="w-4 h-4" />
            <span>Supports PDF (Max 20MB)</span>
          </div>
        </label>
      </div>
      {error && (
        <div className="mt-4 p-4 bg-red-900/20 border border-red-500/30 rounded-xl flex items-center space-x-3 text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  isAnalyzing: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isAnalyzing }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageSelected(e.dataTransfer.files[0]);
    }
  }, [onImageSelected]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onImageSelected(e.target.files[0]);
    }
  }, [onImageSelected]);

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      <div 
        className={`relative group rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out
          ${dragActive 
            ? 'border-blue-500 bg-blue-50 scale-[1.01]' 
            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50 bg-white'
          }
          ${isAnalyzing ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={handleChange}
          accept="image/*"
          disabled={isAnalyzing}
        />
        
        <div className="p-12 flex flex-col items-center justify-center text-center">
          {isAnalyzing ? (
            <div className="flex flex-col items-center gap-4 animate-pulse">
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
              <div className="space-y-1">
                <p className="text-lg font-semibold text-slate-700">Analyzing Image...</p>
                <p className="text-sm text-slate-500">Detecting pills and calculating coordinates</p>
              </div>
            </div>
          ) : (
            <>
              <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${dragActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500'}`}>
                {dragActive ? <UploadCloud size={32} /> : <ImageIcon size={32} />}
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                Drop your image here
              </h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">
                Supports JPG, PNG, WEBP. <br/>Ideally clear, top-down photos of loose pills.
              </p>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium shadow-sm hover:bg-blue-700 transition-colors">
                Browse Files
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;

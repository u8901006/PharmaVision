
import React, { useState, useRef } from 'react';
import { AnalysisResult } from '../types';
import { Maximize2, RotateCw } from 'lucide-react';

interface AnalysisViewProps {
  imageSrc: string;
  result: AnalysisResult | null;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ imageSrc, result, onReset }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate box style from normalized coordinates (0-1000)
  const getBoxStyle = (box: [number, number, number, number]) => {
    const [ymin, xmin, ymax, xmax] = box;
    return {
      top: `${(ymin / 1000) * 100}%`,
      left: `${(xmin / 1000) * 100}%`,
      height: `${((ymax - ymin) / 1000) * 100}%`,
      width: `${((xmax - xmin) / 1000) * 100}%`,
    };
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <Maximize2 size={18} className="text-blue-600" />
          Analysis View
        </h2>
        <button 
          onClick={onReset}
          className="text-sm text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
        >
          <RotateCw size={14} />
          New Scan
        </button>
      </div>

      {/* Image Canvas */}
      <div className="relative flex-1 bg-slate-50 overflow-auto flex items-center justify-center p-4" ref={containerRef}>
        <div className="relative inline-block shadow-lg rounded-sm overflow-hidden">
          <img
            src={imageSrc}
            alt="Analyzed"
            className="max-h-[70vh] w-auto object-contain block"
            onLoad={() => setImageLoaded(true)}
          />
          
          {imageLoaded && result && result.pills_detected.map((pill, index) => {
             // Normalized coordinates 0-1000
             // ymin, xmin, ymax, xmax
             const style = getBoxStyle(pill.box_2d);
             
             return (
              <div
                key={index}
                className="absolute border border-red-500 bg-transparent z-10 hover:bg-red-500/10 transition-colors duration-150"
                style={style}
              >
                {/* Permanent Number Badge */}
                <div className="absolute -top-4 left-[-1px] px-1 py-0.5 bg-red-600 text-white text-[9px] font-bold rounded-sm shadow-sm whitespace-nowrap z-20 leading-none">
                  {index + 1}
                </div>
              </div>
             );
          })}
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
        <span>Displaying {result?.pills_detected.length ?? 0} detections</span>
        <span>Resolution: Normalized 1000x1000</span>
      </div>
    </div>
  );
};

export default AnalysisView;

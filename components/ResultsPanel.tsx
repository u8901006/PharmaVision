import React from 'react';
import { AnalysisResult } from '../types';
import { CheckCircle2, AlertTriangle, Pill, Download } from 'lucide-react';

interface ResultsPanelProps {
  result: AnalysisResult | null;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) return null;

  const confidenceColor = 
    result.confidence === 'High' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' :
    result.confidence === 'Medium' ? 'text-amber-600 bg-amber-50 border-amber-200' :
    'text-red-600 bg-red-50 border-red-200';

  const confidenceIcon = 
    result.confidence === 'High' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />;

  const handleExport = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pill_analysis.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="p-5 border-b border-slate-100">
        <h3 className="font-bold text-slate-800 text-lg mb-1">Results</h3>
        <p className="text-sm text-slate-500">Automated Count Summary</p>
      </div>

      <div className="p-5 space-y-6 overflow-y-auto custom-scrollbar flex-1">
        {/* Main Counter */}
        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 flex flex-col items-center justify-center text-center">
          <span className="text-blue-600 text-sm font-semibold uppercase tracking-wider mb-2">Total Count</span>
          <div className="text-6xl font-bold text-slate-900 tracking-tighter">
            {result.total_count}
          </div>
          <span className="text-slate-500 text-xs mt-2 font-medium">Items Detected</span>
        </div>

        {/* Confidence Meter */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
            AI Confidence Model
          </label>
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${confidenceColor} font-medium text-sm`}>
            {confidenceIcon}
            <span>{result.confidence} Confidence</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
            Based on object boundary clarity, separation, and visual fidelity. Ensure good lighting for best results.
          </p>
        </div>

        {/* List Preview (Scrollable) */}
        <div className="flex-1">
             <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block flex items-center justify-between">
            <span>Detailed Log</span>
            <span className="bg-slate-100 px-2 py-0.5 rounded-full text-slate-600 text-[10px]">{result.pills_detected.length} items</span>
          </label>
          <div className="space-y-2">
            {result.pills_detected.slice(0, 50).map((pill, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-sm hover:bg-slate-100 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:text-blue-600 group-hover:border-blue-200">
                    {idx + 1}
                  </div>
                  <span className="text-slate-700 font-medium flex items-center gap-1">
                    <Pill size={12} className="text-slate-400"/> Pill
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  [{pill.box_2d[0]}, {pill.box_2d[1]}]
                </span>
              </div>
            ))}
            {result.pills_detected.length > 50 && (
                <div className="text-center text-xs text-slate-400 italic pt-2">
                    ... and {result.pills_detected.length - 50} more
                </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
        <button 
          onClick={handleExport}
          className="w-full py-2 px-4 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          <Download size={16} />
          Export Report (JSON)
        </button>
      </div>
    </div>
  );
};

export default ResultsPanel;
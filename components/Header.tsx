
import React from 'react';

interface HeaderProps {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onClear: () => void;
  onExport: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onUndo, onRedo, canUndo, canRedo, onClear, onExport 
}) => {

  const handleExportSVG = () => {
    const svg = document.getElementById('pixel-svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = svgUrl;
      downloadLink.download = 'pixel-art.svg';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  return (
    <header className="h-16 bg-slate-800 border-b border-slate-700 px-6 flex items-center justify-between shadow-lg z-10">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 mr-6">
          <i className="fa-solid fa-paintbrush text-indigo-400 text-2xl"></i>
          <span className="font-bold text-xl tracking-tight hidden sm:inline">PixelCraft <span className="text-indigo-400">Pro</span></span>
        </div>
        
        <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-700">
          <button 
            onClick={onUndo} 
            disabled={!canUndo}
            className="p-2 hover:bg-slate-700 rounded-md disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <i className="fa-solid fa-rotate-left"></i>
          </button>
          <button 
            onClick={onRedo} 
            disabled={!canRedo}
            className="p-2 hover:bg-slate-700 rounded-md disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <i className="fa-solid fa-rotate-right"></i>
          </button>
        </div>

        <button 
          onClick={onClear}
          className="px-3 py-2 bg-slate-700 hover:bg-red-900/40 text-sm font-medium rounded-lg transition-colors border border-slate-600"
        >
          Clear
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={handleExportSVG}
          className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
        >
          <i className="fa-solid fa-download"></i>
          Export SVG
        </button>
      </div>
    </header>
  );
};

export default Header;

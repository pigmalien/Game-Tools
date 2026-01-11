
import React, { useRef } from 'react';
import { GridConfig } from '../types';

interface RightSidebarProps {
  activeColor: string;
  setActiveColor: (color: string) => void;
  palette: string[];
  setPalette: (palette: string[]) => void;
  config: GridConfig;
  setConfig: (config: GridConfig) => void;
}

const RightSidebar: React.FC<RightSidebarProps> = ({
  activeColor, setActiveColor, palette, setPalette, config, setConfig
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const gplInputRef = useRef<HTMLInputElement>(null);

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        const img = new Image();
        img.src = result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (ctx) {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            const colors = new Set<string>();
            const step = Math.max(4, Math.floor(imageData.length / 400));
            for (let i = 0; i < imageData.length; i += step) {
              const r = imageData[i];
              const g = imageData[i + 1];
              const b = imageData[i + 2];
              colors.add(rgbToHex(r, g, b));
              if (colors.size > 24) break;
            }
            setPalette(Array.from(colors));
          }
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGPLUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const lines = text.split('\n');
        const newColors: string[] = [];
        let startParsing = false;

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine === '#') {
            startParsing = true;
            continue;
          }
          if (startParsing && trimmedLine) {
            const match = trimmedLine.match(/^(\d+)\s+(\d+)\s+(\d+)/);
            if (match) {
              const r = parseInt(match[1], 10);
              const g = parseInt(match[2], 10);
              const b = parseInt(match[3], 10);
              if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
                newColors.push(rgbToHex(r, g, b));
              }
            }
          }
        }
        if (newColors.length > 0) {
          setPalette(Array.from(new Set(newColors)));
        }
      };
      reader.readAsText(file);
    }
  };

  const addColorToPalette = () => {
    if (!palette.includes(activeColor)) {
      setPalette([...palette, activeColor]);
    }
  };

  const removeColorFromPalette = (colorToRemove: string) => {
    setPalette(palette.filter(c => c !== colorToRemove));
  };

  return (
    <aside className="w-72 bg-slate-800 border-l border-slate-700 flex flex-col shadow-xl">
      <div className="p-4 border-b border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Palette</h3>
          <div className="flex gap-1">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-1 px-2 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-bold text-slate-300 transition-colors"
              title="Extract colors from image"
            >
              IMG
            </button>
            <button 
              onClick={() => gplInputRef.current?.click()}
              className="p-1 px-2 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-bold text-slate-300 transition-colors"
              title="Import .gpl palette"
            >
              GPL
            </button>
          </div>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
          <input type="file" ref={gplInputRef} className="hidden" accept=".gpl" onChange={handleGPLUpload} />
        </div>
        
        <div className="grid grid-cols-6 gap-2 mb-4">
          {palette.map((color, i) => (
            <div key={`${color}-${i}`} className="group relative aspect-square">
              <button
                onClick={() => setActiveColor(color)}
                className={`w-full h-full rounded border-2 transition-transform hover:scale-110 ${
                  activeColor.toLowerCase() === color.toLowerCase() ? 'border-white ring-2 ring-indigo-500 scale-110' : 'border-slate-700'
                }`}
                style={{ backgroundColor: color }}
              />
              <button 
                onClick={(e) => { e.stopPropagation(); removeColorFromPalette(color); }}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          ))}
          <button 
            onClick={addColorToPalette}
            className="aspect-square rounded border-2 border-dashed border-slate-600 hover:border-slate-400 flex items-center justify-center transition-colors"
            title="Add current color"
          >
            <i className="fa-solid fa-plus text-xs text-slate-500"></i>
          </button>
        </div>

        <div className="flex items-center gap-2 pt-2">
            <input 
              type="color" 
              value={activeColor}
              onChange={(e) => setActiveColor(e.target.value)}
              className="w-8 h-8 rounded bg-transparent border-none cursor-pointer p-0"
            />
            <span className="text-sm font-mono text-slate-400 font-bold uppercase">{activeColor}</span>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Editor Settings</h3>
        
        <div className="space-y-2">
          <label className="flex items-center justify-between cursor-pointer p-2 rounded bg-slate-900/40 hover:bg-slate-700/40 transition-colors">
            <span className="text-sm font-medium text-slate-300">Show Grid</span>
            <input 
              type="checkbox" 
              checked={config.showGrid} 
              onChange={(e) => setConfig({...config, showGrid: e.target.checked})}
              className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer p-2 rounded bg-slate-900/40 hover:bg-slate-700/40 transition-colors">
            <span className="text-sm font-medium text-slate-300">Snap to Grid</span>
            <input 
              type="checkbox" 
              checked={config.snapToGrid} 
              onChange={(e) => setConfig({...config, snapToGrid: e.target.checked})}
              className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
            />
          </label>
        </div>

        <div className="pt-2">
          <label className="text-[10px] text-slate-400 block mb-2 uppercase font-bold">Grid Thickness</label>
          <input 
            type="range" 
            min="0.5" 
            max="5" 
            step="0.1"
            value={config.gridThickness}
            onChange={(e) => setConfig({ ...config, gridThickness: Number(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;


import React from 'react';
import { Tool, GridConfig } from '../types';

interface LeftSidebarProps {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
  config: GridConfig;
  setConfig: (config: GridConfig) => void;
  onResize: (w: number, h: number) => void;
  activeColor: string;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTool, setActiveTool, config, setConfig, onResize, activeColor
}) => {
  const tools = [
    { id: Tool.PENCIL, icon: 'fa-pencil', label: 'Pencil' },
    { id: Tool.ERASER, icon: 'fa-eraser', label: 'Eraser' },
    { id: Tool.BUCKET, icon: 'fa-fill-drip', label: 'Fill' },
    { id: Tool.EYEDROPPER, icon: 'fa-eye-dropper', label: 'Picker' },
  ];

  const presets = [16, 32, 64, 128];

  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col shadow-xl">
      <div className="p-4 border-b border-slate-700">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Tools</h3>
        <div className="grid grid-cols-2 gap-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`flex flex-col items-center justify-center gap-1 p-3 rounded-lg transition-all ${
                activeTool === tool.id 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-700'
              }`}
              title={tool.label}
            >
              <i className={`fa-solid ${tool.icon} text-lg`}></i>
              <span className="text-[10px] font-bold uppercase">{tool.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-b border-slate-700 space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Dimensions</h3>
        <div className="grid grid-cols-2 gap-2">
          {presets.map(size => (
            <button
              key={size}
              onClick={() => onResize(size, size)}
              className={`text-[10px] py-2 rounded font-bold transition-all ${
                config.width === size && config.height === size 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {size}x{size}
            </button>
          ))}
        </div>
        
        <div className="pt-2">
          <label className="text-[10px] text-slate-400 block mb-1 uppercase font-bold">Zoom Level</label>
          <input 
            type="range" 
            min="4" 
            max="64" 
            value={config.tileSize}
            onChange={(e) => setConfig({ ...config, tileSize: Number(e.target.value) })}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-bold">
            <span>SMALL</span>
            <span>LARGE</span>
          </div>
        </div>
      </div>

      <div className="mt-auto p-4 bg-slate-900/50">
        <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg border border-slate-700">
           <div className="w-10 h-10 rounded shadow-inner border border-slate-600 shrink-0" style={{ backgroundColor: activeColor }}></div>
           <div className="flex flex-col overflow-hidden">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Active Tool</span>
              <span className="text-sm font-bold text-slate-300 truncate">{activeTool}</span>
           </div>
        </div>
      </div>
    </aside>
  );
};

export default LeftSidebar;

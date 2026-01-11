
import React, { useState, useEffect, useCallback } from 'react';
import { Tool, GridConfig, Grid } from './types';
import Editor from './components/Editor';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Header from './components/Header';

const DEFAULT_WIDTH = 32;
const DEFAULT_HEIGHT = 32;
const DEFAULT_TILE_SIZE = 20;

export default function App() {
  const [grid, setGrid] = useState<Grid>(
    Array(DEFAULT_HEIGHT).fill(null).map(() => Array(DEFAULT_WIDTH).fill('transparent'))
  );
  const [config, setConfig] = useState<GridConfig>({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    tileSize: DEFAULT_TILE_SIZE,
    showGrid: true,
    snapToGrid: true,
    gridThickness: 1.5
  });
  const [activeTool, setActiveTool] = useState<Tool>(Tool.PENCIL);
  const [activeColor, setActiveColor] = useState<string>('#6366f1');
  const [palette, setPalette] = useState<string[]>(['#ffffff', '#000000', '#f43f5e', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6']);
  const [history, setHistory] = useState<Grid[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Undo / Redo logic
  const pushToHistory = useCallback((newGrid: Grid) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(newGrid)));
    // Keep last 30 states
    if (newHistory.length > 30) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  useEffect(() => {
    // Initial history state
    if (history.length === 0) {
      pushToHistory(grid);
    }
  }, []);

  const undo = () => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setGrid(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setGrid(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  };

  const handleGridChange = (newGrid: Grid) => {
    setGrid(newGrid);
    pushToHistory(newGrid);
  };

  const handleResize = (newWidth: number, newHeight: number) => {
    const newGrid = Array(newHeight).fill(null).map((_, r) => {
      return Array(newWidth).fill(null).map((_, c) => {
        return grid[r] && grid[r][c] ? grid[r][c] : 'transparent';
      });
    });
    setGrid(newGrid);
    setConfig({ ...config, width: newWidth, height: newHeight });
    pushToHistory(newGrid);
  };

  const clearCanvas = () => {
    const cleared = Array(config.height).fill(null).map(() => Array(config.width).fill('transparent'));
    handleGridChange(cleared);
  };

  return (
    <div className="flex flex-col h-screen text-slate-200">
      <Header 
        onUndo={undo} 
        onRedo={redo} 
        canUndo={historyIndex > 0} 
        canRedo={historyIndex < history.length - 1}
        onClear={clearCanvas}
        onExport={() => {}} 
      />
      
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar 
          activeTool={activeTool} 
          setActiveTool={setActiveTool} 
          config={config}
          setConfig={setConfig}
          onResize={handleResize}
          activeColor={activeColor}
        />
        
        <main className="flex-1 overflow-auto bg-slate-900 p-8 flex justify-center items-center relative">
          <div className="canvas-container shadow-2xl border border-slate-700">
            <Editor 
              grid={grid} 
              setGrid={handleGridChange}
              config={config} 
              activeTool={activeTool} 
              activeColor={activeColor}
              setActiveColor={setActiveColor}
            />
          </div>
        </main>

        <RightSidebar 
          activeColor={activeColor}
          setActiveColor={setActiveColor}
          palette={palette}
          setPalette={setPalette}
          config={config}
          setConfig={setConfig}
        />
      </div>
    </div>
  );
}

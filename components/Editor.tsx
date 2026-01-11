
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Tool, GridConfig, Grid } from '../types';

interface EditorProps {
  grid: Grid;
  setGrid: (grid: Grid) => void;
  config: GridConfig;
  activeTool: Tool;
  activeColor: string;
  setActiveColor: (color: string) => void;
}

const Editor: React.FC<EditorProps> = ({ grid, setGrid, config, activeTool, activeColor, setActiveColor }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [hoverCoords, setHoverCoords] = useState<{ x: number, y: number, row: number, col: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getClientCoordsInSvg = (event: React.MouseEvent | React.TouchEvent) => {
    if (!svgRef.current) return null;
    const svg = svgRef.current;
    const CTM = svg.getScreenCTM();
    if (!CTM) return null;

    let clientX, clientY;
    if ('touches' in event) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = event.clientX;
      clientY = event.clientY;
    }

    const x = (clientX - CTM.e) / CTM.a;
    const y = (clientY - CTM.f) / CTM.d;
    return { x, y };
  };

  const getCellCoords = (event: React.MouseEvent | React.TouchEvent) => {
    const pos = getClientCoordsInSvg(event);
    if (!pos) return null;

    const col = Math.floor(pos.x / config.tileSize);
    const row = Math.floor(pos.y / config.tileSize);

    if (col >= 0 && col < config.width && row >= 0 && row < config.height) {
      return { x: pos.x, y: pos.y, row, col };
    }
    return null;
  };

  const floodFill = (grid: Grid, row: number, col: number, targetColor: string, replacementColor: string) => {
    if (targetColor === replacementColor) return grid;
    const newGrid = [...grid.map(r => [...r])];
    const stack = [[row, col]];
    const rows = grid.length;
    const cols = grid[0].length;

    while (stack.length > 0) {
      const [r, c] = stack.pop()!;
      if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
      if (newGrid[r][c] !== targetColor) continue;

      newGrid[r][c] = replacementColor;

      stack.push([r + 1, c]);
      stack.push([r - 1, c]);
      stack.push([r, c + 1]);
      stack.push([r, c - 1]);
    }
    return newGrid;
  };

  const applyTool = (row: number, col: number) => {
    if (activeTool === Tool.PENCIL) {
      if (grid[row][col] === activeColor) return;
      const newGrid = [...grid.map(r => [...r])];
      newGrid[row][col] = activeColor;
      setGrid(newGrid);
    } else if (activeTool === Tool.ERASER) {
      if (grid[row][col] === 'transparent') return;
      const newGrid = [...grid.map(r => [...r])];
      newGrid[row][col] = 'transparent';
      setGrid(newGrid);
    } else if (activeTool === Tool.BUCKET) {
      const targetColor = grid[row][col];
      const filledGrid = floodFill(grid, row, col, targetColor, activeColor);
      setGrid(filledGrid);
    } else if (activeTool === Tool.EYEDROPPER) {
      const color = grid[row][col];
      if (color !== 'transparent') {
        setActiveColor(color);
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const coords = getCellCoords(e);
    if (coords) {
      setIsDrawing(true);
      applyTool(coords.row, coords.col);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const coords = getCellCoords(e);
    setHoverCoords(coords);

    if (isDrawing && coords) {
      if (activeTool === Tool.PENCIL || activeTool === Tool.ERASER) {
        applyTool(coords.row, coords.col);
      }
    }
  };

  const handleMouseLeave = () => {
    setHoverCoords(null);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, []);

  return (
    <svg
      id="pixel-svg"
      ref={svgRef}
      width={config.width * config.tileSize}
      height={config.height * config.tileSize}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="block select-none bg-white/5"
      viewBox={`0 0 ${config.width * config.tileSize} ${config.height * config.tileSize}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="grid-pattern" width={config.tileSize} height={config.tileSize} patternUnits="userSpaceOnUse">
          <path 
            d={`M ${config.tileSize} 0 L 0 0 0 ${config.tileSize}`} 
            fill="none" 
            stroke="#ffffff20" 
            strokeWidth={config.gridThickness} 
          />
        </pattern>
      </defs>
      
      {/* Background and grid lines */}
      {config.showGrid && <rect width="100%" height="100%" fill="url(#grid-pattern)" />}

      {/* Pixels */}
      {grid.map((row, rIdx) => 
        row.map((color, cIdx) => (
          color !== 'transparent' && (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * config.tileSize}
              y={rIdx * config.tileSize}
              width={config.tileSize}
              height={config.tileSize}
              fill={color}
              shapeRendering="crispEdges"
            />
          )
        ))
      )}

      {/* Brush Preview */}
      {hoverCoords && activeTool !== Tool.EYEDROPPER && (
        <rect
          x={config.snapToGrid ? hoverCoords.col * config.tileSize : hoverCoords.x - config.tileSize / 2}
          y={config.snapToGrid ? hoverCoords.row * config.tileSize : hoverCoords.y - config.tileSize / 2}
          width={config.tileSize}
          height={config.tileSize}
          fill={activeTool === Tool.ERASER ? 'rgba(255, 255, 255, 0.2)' : activeColor}
          fillOpacity={0.4}
          stroke={activeColor}
          strokeWidth="1"
          style={{ pointerEvents: 'none' }}
          shapeRendering={config.snapToGrid ? "crispEdges" : "auto"}
        />
      )}
    </svg>
  );
};

export default Editor;

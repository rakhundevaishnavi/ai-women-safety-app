import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Shield, Compass } from 'lucide-react';

interface MapSimulatorProps {
  userLat?: number;
  userLng?: number;
  routeCoordinates?: { lat: number; lng: number }[];
  poiList?: { id: string; name: string; type: string; lat: number; lng: number; hazard: number }[];
  onSelectLocation?: (lat: number, lng: number, label: string) => void;
  activeDestination?: string;
}

export default function MapSimulator({
  onSelectLocation,
  activeDestination
}: MapSimulatorProps) {
  // Center of our styled area
  const [userPos, setUserPos] = useState({ x: 120, y: 160 });
  const [pulse, setPulse] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hardcoded simulated landmarks / POIs
  const pointsOfInterest = [
    { id: '1', name: 'City Police Station HQ', type: 'police', x: 80, y: 100, hazard: 10 },
    { id: '2', name: 'Safe Haven Community Centre', type: 'safehouse', x: 220, y: 80, hazard: 15 },
    { id: '3', name: 'St. Mary Subway Underpass (Dark)', type: 'danger', x: 60, y: 220, hazard: 82 },
    { id: '4', name: 'Brightside All-Night Pharmacy', type: 'safehouse', x: 190, y: 240, hazard: 20 },
    { id: '5', name: 'Grand Central Junction Terminal', type: 'hub', x: 140, y: 180, hazard: 45 }
  ];

  // Animate GPS pulse
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(p => !p);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Soft random walking for userPos to simulate live tracking
  useEffect(() => {
    const walkInterval = setInterval(() => {
      setUserPos(prev => {
        // Drifts slightly toward the destination if active
        if (activeDestination) {
          const destPOI = pointsOfInterest.find(p => p.name === activeDestination) || pointsOfInterest[4];
          const dx = destPOI.x - prev.x;
          const dy = destPOI.y - prev.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance > 5) {
            return {
              x: prev.x + (dx / distance) * 4,
              y: prev.y + (dy / distance) * 4
            };
          }
        }
        // Small random drift
        return {
          x: Math.max(20, Math.min(260, prev.x + (Math.random() - 0.5) * 1.5)),
          y: Math.max(20, Math.min(320, prev.y + (Math.random() - 0.5) * 1.5))
        };
      });
    }, 2000);

    return () => clearInterval(walkInterval);
  }, [activeDestination]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !onSelectLocation) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked near a POI
    let clickedPOI = pointsOfInterest.find(poi => {
      const dist = Math.sqrt((poi.x - x) ** 2 + (poi.y - y) ** 2);
      return dist < 15;
    });

    if (clickedPOI) {
      onSelectLocation(clickedPOI.x, clickedPOI.y, clickedPOI.name);
    } else {
      // Create arbitrary custom point
      const customLabel = `Point at (${Math.round(x)}, ${Math.round(y)})`;
      onSelectLocation(x, y, customLabel);
    }
  };

  return (
    <div className="relative w-full h-80 rounded-2xl overflow-hidden bg-slate-950 border border-purple-500/30 shadow-lg shadow-purple-950/20">
      {/* Dynamic Styled Canvas Map Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#8b5cf6_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      {/* Map Content Viewport */}
      <canvas
        ref={canvasRef}
        width={280}
        height={320}
        onClick={handleCanvasClick}
        className="w-full h-full cursor-crosshair bg-slate-900 block"
        style={{ imageRendering: 'auto' }}
      >
        {/* Fallback */}
      </canvas>

      {/* Decorative Simulated HUD Map Indicators */}
      <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur border border-purple-500/40 text-[10px] px-2 py-1 rounded text-purple-200 font-mono flex items-center gap-1">
        <Compass className="w-3 h-3 text-purple-400 animate-spin-slow" />
        <span>G-GPS: ACTIVE LOCK (3.4m)</span>
      </div>

      <div className="absolute bottom-3 right-3 bg-slate-900/95 backdrop-blur border border-purple-500/40 text-[10px] px-2 py-1 rounded text-purple-200 font-mono">
        <span>GRID RANGE: 500m</span>
      </div>

      {/* Overlay POI Tooltips / Legend */}
      <div className="absolute bottom-3 left-3 flex flex-col gap-1 pointer-events-none">
        <div className="flex items-center gap-1.5 text-[9px] bg-slate-950/90 px-2 py-0.5 rounded border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-950"></span>
          <span className="text-emerald-400">Safe Haven</span>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] bg-slate-950/90 px-2 py-0.5 rounded border border-rose-500/20">
          <span className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-rose-950"></span>
          <span className="text-rose-400">High Risk Area</span>
        </div>
      </div>

      {/* Drawing Simulated Vector Roads/Bridges/POI Layers with SVG Elements on Top for flawless clickability */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 280 320">
        {/* Road 1 (Main Road Vertical) */}
        <line x1={140} y1={0} x2={140} y2={320} stroke="#475569" strokeWidth={6} strokeLinecap="round" opacity={0.4} />
        {/* Road 2 (Diagonal High St) */}
        <line x1={0} y1={100} x2={280} y2={220} stroke="#475569" strokeWidth={5} opacity={0.4} />
        {/* Alley 1 */}
        <line x1={40} y1={0} x2={240} y2={320} stroke="#475569" strokeWidth={2} strokeDasharray="4 4" opacity={0.3} />

        {/* Route Line if Destination walk is in progress */}
        {activeDestination && (
          (() => {
            const destPOI = pointsOfInterest.find(p => p.name === activeDestination) || pointsOfInterest[4];
            return (
              <>
                <line
                  x1={userPos.x}
                  y1={userPos.y}
                  x2={destPOI.x}
                  y2={destPOI.y}
                  stroke="#a855f7"
                  strokeWidth={3}
                  strokeDasharray="5 3"
                  className="animate-pulse"
                />
                {/* Destination Pin */}
                <g transform={`translate(${destPOI.x - 10}, ${destPOI.y - 22})`}>
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#ec4899" />
                  <circle cx="12" cy="9" r="3" fill="#ffffff" />
                </g>
              </>
            );
          })()
        )}

        {/* Draw POIs */}
        {pointsOfInterest.map(poi => {
          const color = poi.type === 'danger' ? '#ef4444' : poi.type === 'safehouse' ? '#10b981' : poi.type === 'police' ? '#3b82f6' : '#f59e0b';
          const iconSymbol = poi.type === 'police' ? '👮' : poi.type === 'safehouse' ? '🏠' : poi.type === 'danger' ? '⚠️' : '📍';
          return (
            <g key={poi.id} className="cursor-pointer" style={{ pointerEvents: 'auto' }}>
              {/* Threat circular footprint */}
              {poi.type === 'danger' && (
                <circle cx={poi.x} cy={poi.y} r={28} fill="rgba(239, 68, 68, 0.12)" stroke="rgba(239, 68, 68, 0.3)" strokeWidth={1} strokeDasharray="3 2" className="animate-pulse" />
              )}
              {poi.type === 'police' && (
                <circle cx={poi.x} cy={poi.y} r={24} fill="rgba(59, 130, 246, 0.1)" stroke="rgba(59, 130, 246, 0.2)" strokeWidth={1} />
              )}
              <circle
                cx={poi.x}
                cy={poi.y}
                r={10}
                fill="#1e293b"
                stroke={color}
                strokeWidth={2}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSelectLocation) onSelectLocation(poi.x, poi.y, poi.name);
                }}
              />
              <text
                x={poi.x}
                y={poi.y + 3}
                fontSize={8}
                textAnchor="middle"
                className="select-none pointer-events-none"
              >
                {iconSymbol}
              </text>
              <text
                x={poi.x}
                y={poi.y - 13}
                fontSize={8.5}
                fill="#cbd5e1"
                fontWeight="bold"
                textAnchor="middle"
                className="bg-slate-900 drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]"
              >
                {poi.name.split(' ')[0]}
              </text>
            </g>
          );
        })}

        {/* Live User tracking point */}
        <g transform={`translate(${userPos.x}, ${userPos.y})`}>
          {pulse && <circle r={14} fill="rgba(168, 85, 247, 0.35)" className="animate-ping" />}
          <circle r={7} fill="#c084fc" stroke="#ffffff" strokeWidth={2} />
          <circle r={3} fill="#a855f7" />
        </g>
      </svg>

      {/* Action panel at the very bottom overlay */}
      {activeDestination && (
        <div className="absolute bottom-12 left-2 right-2 bg-slate-950/90 border border-purple-500/30 backdrop-blur-sm rounded-lg p-2 flex items-center justify-between text-[11px] text-white">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
            <span>Heading to: <strong>{activeDestination}</strong></span>
          </div>
          <span className="text-purple-300 font-mono">D_ETA: ~{(userPos.x + userPos.y) % 8 + 3}m</span>
        </div>
      )}
    </div>
  );
}

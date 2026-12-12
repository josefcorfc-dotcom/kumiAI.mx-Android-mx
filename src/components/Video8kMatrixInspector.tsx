import React, { useState, useEffect, useRef } from 'react';
import { Video, Film, Tv, Radio, Cpu, ShieldCheck, Zap, Play, Pause, RefreshCw, BarChart2, Layers } from 'lucide-react';

interface Video8kMatrixInspectorProps {
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const Video8kMatrixInspector: React.FC<Video8kMatrixInspectorProps> = ({ onAddLog }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [codec, setCodec] = useState<'AV1' | 'HEVC' | 'ST2110'>('ST2110');
  const [frameRate, setFrameRate] = useState<number>(60);
  const [bitrate, setBitrate] = useState<number>(120); // Mbps
  const [latency, setLatency] = useState<number>(24); // ms
  const [fpsCurrent, setFpsCurrent] = useState<number>(60);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation loop for 8K UHDF matrix simulation
  useEffect(() => {
    let animationFrameId: number;
    let time = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (canvas && isPlaying) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          // Clear background
          ctx.fillStyle = '#050505';
          ctx.fillRect(0, 0, width, height);

          // Grid pattern for 8K matrix feel
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1;
          const gridSize = 20;
          for (let x = 0; x < width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = 0; y < height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }

          // Dynamic sine wave representing 97.050GHz pulse + 8K video scanlines
          time += 0.05;
          ctx.beginPath();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#FF4400';

          for (let x = 0; x < width; x += 4) {
            const y = height / 2 +
              Math.sin(x * 0.03 + time) * 35 +
              Math.cos(x * 0.08 - time * 1.5) * 15;

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Secondary pulse wave (Cyan ℵ₁ frequency)
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#00ffcc';
          for (let x = 0; x < width; x += 6) {
            const y = height / 2 +
              Math.sin(x * 0.05 - time * 2) * 20;

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Overlay 8K UHDF Telemetry text inside canvas
          ctx.font = 'bold 12px monospace';
          ctx.fillStyle = '#00ffcc';
          ctx.fillText('NATIVO 8K UHDF [7680x4320]', 16, 28);

          ctx.fillStyle = '#FF4400';
          ctx.fillText(`SMPTE ST 2110 // FREQ: 97.050 GHz // LAT: ${latency}ms`, 16, 48);

          ctx.fillStyle = '#888888';
          ctx.fillText(`CODEC: ${codec} | BITRATE: ${bitrate} Mbps | FPS: ${fpsCurrent}`, 16, height - 16);

          // Corner brackets for high-tech camera HUD
          ctx.strokeStyle = '#FF4400';
          ctx.lineWidth = 2;
          const bSize = 16;
          // Top Left
          ctx.beginPath(); ctx.moveTo(8, 8 + bSize); ctx.lineTo(8, 8); ctx.lineTo(8 + bSize, 8); ctx.stroke();
          // Top Right
          ctx.beginPath(); ctx.moveTo(width - 8 - bSize, 8); ctx.lineTo(width - 8, 8); ctx.lineTo(width - 8, 8 + bSize); ctx.stroke();
          // Bottom Left
          ctx.beginPath(); ctx.moveTo(8, height - 8 - bSize); ctx.lineTo(8, height - 8); ctx.lineTo(8 + bSize, height - 8); ctx.stroke();
          // Bottom Right
          ctx.beginPath(); ctx.moveTo(width - 8 - bSize, height - 8); ctx.lineTo(width - 8, height - 8); ctx.lineTo(width - 8, height - 8 - bSize); ctx.stroke();
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, codec, bitrate, latency, fpsCurrent]);

  // Jitter simulation for latency and fps
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setLatency(Math.floor(22 + Math.random() * 6));
      setFpsCurrent(frameRate + (Math.random() > 0.5 ? 0 : Math.floor(Math.random() * 2)));
    }, 2000);
    return () => clearInterval(interval);
  }, [isPlaying, frameRate]);

  const handleTogglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    if (nextState) {
      onAddLog('PULSE', 'Inyección Video 8K Nativo Reanudada', `Transmisión ${codec} 7680x4320 @ ${frameRate}FPS activada`);
    } else {
      onAddLog('WARN', 'Inyección Video 8K Nativo Pausada', 'Flujo de vídeo en espera');
    }
  };

  const handleCodecChange = (newCodec: 'AV1' | 'HEVC' | 'ST2110') => {
    setCodec(newCodec);
    onAddLog('INFO', `Códec de Vídeo 8K actualizado a ${newCodec}`, `Perfil optimizado para flujo UHDF Matrix`);
  };

  const handleSimulatePulse = () => {
    onAddLog('PULSE', 'Sincronización Matrix UHDF 8K Ejecutada', 'Sello AEA-LOCKED-512-CANTOR-V25 verificado a 97050.0 TGMHz');
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-5 space-y-5 font-mono shadow-xl relative overflow-hidden">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f1f1f] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#1c120c] border border-[#4d2600] rounded-xl text-[#FF4400]">
            <Tv className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm text-[#e0e0e0] tracking-wide">
                Control de Inyección Matrix UHDF 8K
              </h3>
              <span className="px-2 py-0.5 bg-[#FF4400] text-[#050505] font-extrabold text-[10px] rounded uppercase tracking-wider">
                Nativo 8K
              </span>
            </div>
            <p className="text-xs text-[#888888]">
              SMPTE ST 2110 • 7680x4320 (UHDF) • Frecuencia 97.050GHz • ML-KEM-1024_Σ
            </p>
          </div>
        </div>

        {/* Live Status Indicator */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          <span className={`w-2.5 h-2.5 rounded-full ${isPlaying ? 'bg-[#00ffcc] animate-ping' : 'bg-[#ff4444]'}`} />
          <span className={isPlaying ? 'text-[#00ffcc] font-bold' : 'text-[#ff4444]'}>
            {isPlaying ? 'ESTREAMING 8K ACTIVO' : 'EN ESPERA'}
          </span>
        </div>
      </div>

      {/* Canvas Video HUD Stream Simulation */}
      <div className="relative rounded-xl overflow-hidden border border-[#222222] bg-[#050505]">
        <canvas
          ref={canvasRef}
          width={640}
          height={280}
          className="w-full h-56 sm:h-64 object-cover"
        />

        {/* Top Controls Overlay */}
        <div className="absolute top-3 right-3 flex items-center space-x-2">
          <button
            id="btn-toggle-8k-play"
            onClick={handleTogglePlay}
            className="p-2 bg-[#0a0a0a]/80 hover:bg-[#1f1f1f] backdrop-blur border border-[#333333] text-[#e0e0e0] rounded-lg transition"
            title={isPlaying ? 'Pausar Inyección' : 'Reanudar Inyección'}
          >
            {isPlaying ? <Pause className="w-4 h-4 text-[#FF4400]" /> : <Play className="w-4 h-4 text-[#00ffcc]" />}
          </button>
          <button
            id="btn-sync-8k-matrix"
            onClick={handleSimulatePulse}
            className="p-2 bg-[#0a0a0a]/80 hover:bg-[#1f1f1f] backdrop-blur border border-[#333333] text-[#e0e0e0] rounded-lg transition"
            title="Sincronizar Matriz 8K"
          >
            <RefreshCw className="w-4 h-4 text-[#00ffcc]" />
          </button>
        </div>
      </div>

      {/* Quick Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
          <span className="text-[#777777] block text-[11px]">Resolución Nativa</span>
          <span className="font-bold text-[#e0e0e0] text-sm">7680 x 4320</span>
          <span className="text-[#00ffcc] text-[10px] block mt-0.5">UHDF Ultra-Fidelidad</span>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
          <span className="text-[#777777] block text-[11px]">Estándar de Emisión</span>
          <span className="font-bold text-[#FF4400] text-sm">SMPTE ST 2110</span>
          <span className="text-[#888888] text-[10px] block mt-0.5">Uncompressed IP</span>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
          <span className="text-[#777777] block text-[11px]">Tasa de Transferencia</span>
          <span className="font-bold text-[#e0e0e0] text-sm">{bitrate} Mbps</span>
          <span className="text-[#888888] text-[10px] block mt-0.5">Rango Sugerido 80-120</span>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
          <span className="text-[#777777] block text-[11px]">Latencia Global</span>
          <span className="font-bold text-[#00ffcc] text-sm">&lt; {latency} ms</span>
          <span className="text-[#888888] text-[10px] block mt-0.5">Sincronía 97.050GHz</span>
        </div>
      </div>

      {/* Control Panel: Codec, FPS & Bitrate Adjustment */}
      <div className="bg-[#050505] border border-[#1c120c] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Codec Selection */}
          <div className="flex items-center space-x-2">
            <span className="text-[#888888]">Códec Nativo:</span>
            <div className="flex space-x-1">
              {(['ST2110', 'AV1', 'HEVC'] as const).map(c => (
                <button
                  key={c}
                  id={`btn-codec-${c}`}
                  onClick={() => handleCodecChange(c)}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition ${
                    codec === c
                      ? 'bg-[#FF4400] text-[#050505]'
                      : 'bg-[#121212] text-[#888888] hover:text-[#cccccc]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Frame Rate Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-[#888888]">Frecuencia Cuadros:</span>
            <select
              id="select-8k-fps"
              value={frameRate}
              onChange={(e) => {
                const newFps = Number(e.target.value);
                setFrameRate(newFps);
                onAddLog('INFO', `Tasa de cuadros ajustada a ${newFps} FPS`);
              }}
              className="bg-[#0a0a0a] border border-[#222222] text-[#e0e0e0] rounded px-2 py-1 text-xs outline-none"
            >
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS (Estándar)</option>
              <option value={120}>120 FPS (Alta Velocidad)</option>
            </select>
          </div>

          {/* Bitrate Slider */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-[#888888]">Bitrate (Mbps):</span>
            <input
              id="slider-8k-bitrate"
              type="range"
              min={50}
              max={300}
              step={10}
              value={bitrate}
              onChange={(e) => setBitrate(Number(e.target.value))}
              className="w-28 accent-[#FF4400]"
            />
            <span className="text-[#FF4400] font-bold">{bitrate}</span>
          </div>

        </div>
      </div>

      {/* Security & Verification Metadata Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#666666] pt-1">
        <div className="flex items-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00ffcc]" />
          <span>Sello Criptográfico: <strong className="text-[#cccccc]">AEA-LOCKED-512-CANTOR-V25</strong></span>
        </div>
        <div className="flex items-center space-x-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#FF4400]" />
          <span>Nodo: <strong className="text-[#cccccc]">SQ-3000_G6 (cantoriano-leyvajf)</strong></span>
        </div>
      </div>

    </div>
  );
};

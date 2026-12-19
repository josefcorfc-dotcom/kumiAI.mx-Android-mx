import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Cpu,
  Database,
  Cloud,
  Activity,
  Shield,
  Zap,
  Terminal,
  Pause,
  Play,
  Trash2,
  Gauge,
  MapPin,
  Lock,
  Unlock,
} from 'lucide-react';
import { EngineConfig } from '../types';

interface TetraPlanarPanelProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

interface PlaneLog {
  id: number;
  time: string;
  type: 'info' | 'success' | 'warning' | 'highlight' | 'error';
  message: string;
}

const PLANES = [
  {
    id: 'PI_1',
    name: 'PI_1: SENSORIAL',
    desc: 'Pub/Sub + Storage (Ingesta de Pulsos)',
    detail: 'Captura de eventos binarios sintéticos y telemetría de nodo en buffers circulares. Sin recolección de datos neuronales de clientes.',
    icon: Cloud,
    accent: 'text-sky-400',
    border: 'border-sky-500/40',
    bg: 'bg-sky-950/20',
  },
  {
    id: 'PI_2',
    name: 'PI_2: ESPACIO LATENTE',
    desc: 'Vertex AI Matching (R^8 → R^4)',
    detail: 'Proyección lógico-combinatoria y cálculo determinista de distancia de Hamming normalizada β = 1 − d/m.',
    icon: Activity,
    accent: 'text-purple-400',
    border: 'border-purple-500/40',
    bg: 'bg-purple-950/20',
  },
  {
    id: 'PI_3',
    name: 'PI_3: CRIPTOGRAFÍA',
    desc: 'Cloud KMS (ML-KEM-1024_Σ)',
    detail: 'Diseño de referencia con sellos SHA-256 y verificación local Web Crypto AES-256-GCM en navegador (sin claves incrustadas).',
    icon: Shield,
    accent: 'text-amber-400',
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/20',
  },
  {
    id: 'PI_4',
    name: 'PI_4: EJECUCIÓN',
    desc: 'Cloud Run + Meta AI + RN Windows',
    detail: 'Objetivo de sincronización local y compilación Android/Termux para OPPO A40 (CPH2669, arm64-v8a, NDK 21.3.6528147).',
    icon: Zap,
    accent: 'text-emerald-400',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/20',
  },
] as const;

function computeCollatzStats(seed: number) {
  let n = Math.max(1, Math.floor(seed));
  const start = n;
  let steps = 0;
  let peak = n;
  let oddCount = 0;
  while (n !== 1 && steps < 500) {
    if (n % 2 === 0) {
      n = n / 2;
    } else {
      n = 3 * n + 1;
      oddCount += 1;
    }
    if (n > peak) peak = n;
    steps += 1;
  }
  const oddRatio = steps > 0 ? oddCount / steps : 0;
  // Shannon binary entropy H(p) of parity transitions in the Collatz trajectory
  const p = Math.min(0.9999, Math.max(0.0001, oddRatio));
  const entropy = -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
  return { start, steps, peak, oddCount, entropy };
}

export const TetraPlanarPanel: React.FC<TetraPlanarPanelProps> = ({ config, onAddLog }) => {
  const [selectedPlane, setSelectedPlane] = useState<string>('PI_1');
  const [isSyncing, setIsSyncing] = useState(true);
  const [collatzSeed, setCollatzSeed] = useState(27);
  const [gnssLocked, setGnssLocked] = useState(true);
  const [planeLogs, setPlaneLogs] = useState<PlaneLog[]>([
    {
      id: 1,
      time: new Date().toLocaleTimeString(),
      type: 'info',
      message: 'Iniciando monitor local TELEMETRÍA_PLANA // SYNC_META_AI (sin envío externo)...',
    },
    {
      id: 2,
      time: new Date().toLocaleTimeString(),
      type: 'highlight',
      message: 'Postulado activo: ∞ - n = Capacidad residual operativa perpetua',
    },
  ]);
  const logsEndRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(3);

  const collatz = useMemo(() => computeCollatzStats(collatzSeed), [collatzSeed]);

  useEffect(() => {
    if (!isSyncing) return;
    const messages = [
      { type: 'info' as const, msg: 'PI_1: Muestreo sintético de pulsos binarios (local).' },
      { type: 'success' as const, msg: 'PI_2: Coherencia de umbral verificada (H=0.9998 / ε=0.9940).' },
      { type: 'highlight' as const, msg: `Collatz 3x+1 [semilla=${collatzSeed}]: ${collatz.steps} pasos, entropía H=${collatz.entropy.toFixed(4)} bits.` },
      { type: 'info' as const, msg: 'PI_3: Integridad local verificada (sin claves API expuestas).' },
      { type: 'warning' as const, msg: 'PI_4: Telemetría local simulada — no representa validación externa.' },
    ];
    let idx = 0;
    const timer = window.setInterval(() => {
      const sample = messages[idx % messages.length];
      idx += 1;
      setPlaneLogs(prev => {
        const next: PlaneLog[] = [
          ...prev,
          {
            id: seqRef.current++,
            time: new Date().toLocaleTimeString(),
            type: sample.type,
            message: sample.msg,
          },
        ];
        return next.slice(-60);
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isSyncing, collatzSeed, collatz.steps, collatz.entropy]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [planeLogs]);

  const activePlane = PLANES.find(p => p.id === selectedPlane) || PLANES[0];

  // SVG semi-circle gauge needle angle (-90deg to +90deg for entropy 0..1)
  const clampedEntropy = Math.max(0, Math.min(1, collatz.entropy));
  const needleAngle = -90 + clampedEntropy * 180;

  const handleToggleSync = () => {
    const next = !isSyncing;
    setIsSyncing(next);
    onAddLog('INFO', next ? 'Monitor Tetra-Planar reanudado (local).' : 'Monitor Tetra-Planar en pausa.');
  };

  const handleNextSeed = () => {
    const nextSeed = collatzSeed >= 99 ? 27 : collatzSeed + 4;
    setCollatzSeed(nextSeed);
    const stats = computeCollatzStats(nextSeed);
    onAddLog('PULSE', `Entropía 3x+1 recalculada (semilla ${nextSeed})`, `${stats.steps} pasos | H=${stats.entropy.toFixed(4)} bits`);
  };

  const logColor = (type: PlaneLog['type']) => {
    switch (type) {
      case 'info': return 'text-sky-300';
      case 'success': return 'text-emerald-400';
      case 'warning': return 'text-amber-400';
      case 'highlight': return 'text-cyan-300 font-bold';
      case 'error': return 'text-rose-400';
    }
  };

  return (
    <div id="tetra-planar-panel" className="space-y-6 font-mono">
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Theory & Tetra-Planar Architecture */}
        <div className="lg:col-span-1 flex flex-col gap-5">
          {/* Fundamentación Teórica */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl relative overflow-hidden space-y-4">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-[#FF4400] to-blue-600" />
            <h2 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2 uppercase tracking-wider">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <span>Fundamentación Teórica</span>
            </h2>
            <div className="space-y-3.5 text-xs text-[#b0b0b0] leading-relaxed">
              <p>
                <strong className="text-cyan-300">Biyección de Cantor:</strong>{' '}
                <code className="text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
                  |ℕ| = |ℕ − {'{n}'}|
                </code>{' '}
                Quitar &apos;n&apos; elementos a un conjunto infinito numerable no altera su cardinalidad.
              </p>
              <p>
                <strong className="text-cyan-300">Postulado NeuroBIN:</strong>{' '}
                <code className="text-cyan-300 bg-cyan-400/10 px-1.5 py-0.5 rounded">
                  ∞ − n = Capacidad residual operativa perpetua
                </code>
              </p>
              <p className="italic text-[#888888] border-l-2 border-cyan-700 pl-3">
                &ldquo;NeuroBIN no simula el cerebro. Reconoce que el pulso biológico y el bit hablan el mismo idioma.&rdquo;
              </p>
              <p className="text-[11px] text-[#777777] pt-1">
                Nota: Los estados mostrados corresponden a simulación y cálculo local determinista en navegador.
              </p>
            </div>
          </div>

          {/* Analog Collatz 3x+1 Entropy Gauge Widget */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#FF4400]" />
                <h3 className="text-xs font-bold text-[#f5f5f5] uppercase tracking-wider">
                  Entropía (3x+1) Collatz
                </h3>
              </div>
              <button
                id="btn-recalc-collatz"
                onClick={handleNextSeed}
                className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-[#1c120c] border border-[#4d2600] text-[#ff8c00] hover:text-[#FF4400] transition active:scale-95"
              >
                Semilla +4 ({collatzSeed})
              </button>
            </div>

            <div className="flex flex-col items-center">
              <svg viewBox="0 0 220 125" className="w-full max-w-[240px]" aria-label="Medidor analógico de entropía Collatz 3x+1">
                <defs>
                  <linearGradient id="entropyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#00ffcc" />
                    <stop offset="100%" stopColor="#FF4400" />
                  </linearGradient>
                </defs>
                <path
                  d="M 20 105 A 90 90 0 0 1 200 105"
                  fill="none"
                  stroke="#1f1f1f"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <path
                  d="M 20 105 A 90 90 0 0 1 200 105"
                  fill="none"
                  stroke="url(#entropyGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <g transform={`translate(110, 105) rotate(${needleAngle})`}>
                  <line x1="0" y1="0" x2="0" y2="-76" stroke="#f5f5f5" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="7" fill="#FF4400" stroke="#050505" strokeWidth="2" />
                </g>
                <text x="20" y="122" fill="#777777" fontSize="10" textAnchor="middle">0.0</text>
                <text x="110" y="122" fill="#f5f5f5" fontSize="12" fontWeight="bold" textAnchor="middle">
                  H = {collatz.entropy.toFixed(4)}
                </text>
                <text x="200" y="122" fill="#777777" fontSize="10" textAnchor="middle">1.0</text>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-lg p-2">
                <div className="text-[#777777]">Pasos</div>
                <div className="text-cyan-300 font-bold">{collatz.steps}</div>
              </div>
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-lg p-2">
                <div className="text-[#777777]">Pico</div>
                <div className="text-[#ff8c00] font-bold">{collatz.peak}</div>
              </div>
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-lg p-2">
                <div className="text-[#777777]">Impares</div>
                <div className="text-emerald-400 font-bold">{collatz.oddCount}</div>
              </div>
            </div>

            <p className="text-[10px] text-[#777777] text-center leading-snug">
              kumi-aleph-engine@1.0.0 • Android 14 TPM(3x+1) 2.0 • Nodo {config?.nodeId || 'MX-SQ-3000_G6'}
            </p>
          </div>

          {/* GNSS San Quintín Reference Card */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#00ffcc]" />
                <h3 className="font-bold text-[#f5f5f5] uppercase tracking-wider">
                  Rastreo GNSS (San Quintín)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !gnssLocked;
                  setGnssLocked(next);
                  onAddLog('INFO', next ? 'Satélites GNSS bloqueados (referencia local).' : 'Satélites GNSS desbloqueados (referencia local).');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                  gnssLocked
                    ? 'bg-[#091a12] border-[#14422b] text-[#00ffcc]'
                    : 'bg-[#1c120c] border-[#4d2600] text-[#ff8c00]'
                }`}
              >
                {gnssLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{gnssLocked ? 'Bloqueado' : 'Desbloqueado'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-lg p-2">
                <div className="text-[#777777]">Ubicación Ref.</div>
                <div className="text-[#e0e0e0] font-bold">30.56° N, 115.94° W</div>
              </div>
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-lg p-2">
                <div className="text-[#777777]">Latencia Ref.</div>
                <div className="text-cyan-300 font-bold">0.048 ms</div>
              </div>
            </div>
            <p className="text-[10px] text-[#777777]">
              San Quintín, Baja California, México (telemetría de referencia local).
            </p>
          </div>
        </div>

        {/* Right Column: Tetra-Planar Cards + Live Telemetry Terminal */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Arquitectura Tetra-Planar */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2 uppercase tracking-wider">
                <Database className="w-5 h-5 text-cyan-400" />
                <span>Arquitectura Tetra-Planar</span>
              </h2>
              <span className="text-[10px] text-cyan-300 bg-cyan-950/40 border border-cyan-800/50 px-2 py-0.5 rounded">
                4 Planos Activos
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLANES.map(plane => {
                const Icon = plane.icon;
                const isSelected = plane.id === selectedPlane;
                return (
                  <button
                    key={plane.id}
                    type="button"
                    onClick={() => setSelectedPlane(plane.id)}
                    className={`text-left flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? `${plane.bg} ${plane.border} shadow-md`
                        : 'bg-[#050505] border-[#1f1f1f] hover:border-[#333333]'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      <Icon className={`w-4 h-4 ${plane.accent}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#e5e5e5] text-xs">{plane.name}</div>
                      <div className="text-[#888888] text-[11px] mt-1">{plane.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3.5 text-xs">
              <div className="font-bold text-cyan-300 mb-1">{activePlane.name} — Alcance Operativo</div>
              <p className="text-[#aaaaaa] leading-relaxed">{activePlane.detail}</p>
            </div>
          </div>

          {/* Live Terminal & Sync Monitor */}
          <div className="bg-black border border-cyan-900/40 rounded-2xl overflow-hidden shadow-2xl flex flex-col flex-1 min-h-[260px]">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111111] px-4 py-2.5 border-b border-[#1f1f1f]">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                <Terminal className="w-4 h-4" />
                <span>TELEMETRÍA_PLANA // SYNC_META_AI</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSync}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                    isSyncing
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                  }`}
                >
                  {isSyncing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isSyncing ? 'PAUSAR SINCRONIZACIÓN' : 'REANUDAR SINCRONIZACIÓN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaneLogs([])}
                  className="p-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] text-[#888888] hover:text-[#e0e0e0] transition"
                  title="Limpiar terminal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto text-xs leading-relaxed max-h-[300px] space-y-1">
              {planeLogs.length === 0 ? (
                <div className="text-[#666666] italic">
                  Iniciando protocolo de sincronización local...
                </div>
              ) : (
                planeLogs.map(log => (
                  <div key={log.id} className={logColor(log.type)}>
                    <span className="text-[#666666] mr-2">[{log.time}]</span>
                    <span>{log.message}</span>
                  </div>
                ))
              )}
              <div ref={logsEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

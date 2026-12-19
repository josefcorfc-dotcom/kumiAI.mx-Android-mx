import React, { useMemo, useState } from 'react';
import { Layers, Lock, Unlock, RefreshCw, Calculator } from 'lucide-react';

interface FourLayerDemoPanelProps {
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const H_THRESHOLD = 0.9998;
const EPS_THRESHOLD = 0.9940;

export const FourLayerDemoPanel: React.FC<FourLayerDemoPanelProps> = ({ onAddLog }) => {
  const [vectorLen, setVectorLen] = useState(1000);
  const [hammingDist, setHammingDist] = useState(4);
  const [cantorDepth, setCantorDepth] = useState(4);

  const [sampleText, setSampleText] = useState('NeuroBIN sintético: verificación local AES-256-GCM');
  const [cryptoState, setCryptoState] = useState<{
    ivHex: string;
    cipherHex: string;
    decrypted: string;
  } | null>(null);
  const [cryptoBusy, setCryptoBusy] = useState(false);

  const metrics = useMemo(() => {
    const m = Math.max(1, vectorLen);
    const d = Math.max(0, Math.min(m, hammingDist));
    const beta = 1 - d / m;
    const maxCoreD = Math.floor(m / 5000);
    const maxEpsD = Math.floor((3 * m) / 500);
    const passesH = d <= maxCoreD;
    const passesEps = d <= maxEpsD;
    const cantorIntervals = Math.pow(2, cantorDepth);
    const cantorDenominator = Math.pow(3, cantorDepth);
    return { m, d, beta, maxCoreD, maxEpsD, passesH, passesEps, cantorIntervals, cantorDenominator };
  }, [vectorLen, hammingDist, cantorDepth]);

  const handleRunAesTest = async () => {
    setCryptoBusy(true);
    try {
      const key = await window.crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const encoded = new TextEncoder().encode(sampleText);
      const cipherBuffer = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
      const plainBuffer = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBuffer);

      const toHex = (arr: Uint8Array) =>
        Array.from(arr)
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');

      const ivHex = toHex(iv);
      const cipherHex = toHex(new Uint8Array(cipherBuffer));
      const decrypted = new TextDecoder().decode(plainBuffer);

      setCryptoState({ ivHex, cipherHex, decrypted });
      onAddLog('SUCCESS', 'Prueba local Web Crypto AES-256-GCM completada', `IV: ${ivHex}`);
    } catch (err: any) {
      onAddLog('WARN', 'Error ejecutando Web Crypto AES-256-GCM', err?.message);
    } finally {
      setCryptoBusy(false);
    }
  };

  return (
    <div id="four-layer-demo-panel" className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-6 font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f1f1f] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#1c120c] border border-[#4d2600] rounded-xl text-[#FF4400]">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-[#f5f5f5] uppercase tracking-wider">
              Demo de Cuatro Capas (Cálculo Finito &amp; Cripto Local)
            </h2>
            <p className="text-xs text-[#888888]">
              Vectores binarios m, distancia de Hamming d, construcción de Cantor y AES-256-GCM real en navegador
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2">
          <label className="text-[#888888] flex justify-between">
            <span>Longitud vector (m)</span>
            <strong className="text-[#f5f5f5]">{metrics.m}</strong>
          </label>
          <input
            type="range"
            min={1}
            max={10000}
            value={vectorLen}
            onChange={e => setVectorLen(Number(e.target.value))}
            className="w-full accent-[#FF4400]"
          />
          <div className="flex gap-1.5 pt-1">
            {[167, 1000, 5000].map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => setVectorLen(preset)}
                className="px-2 py-0.5 rounded bg-[#141414] border border-[#2a2a2a] text-[10px] text-[#ff8c00] hover:bg-[#1f1f1f]"
              >
                m={preset}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2">
          <label className="text-[#888888] flex justify-between">
            <span>Discrepancias Hamming (d)</span>
            <strong className="text-cyan-300">{metrics.d}</strong>
          </label>
          <input
            type="range"
            min={0}
            max={Math.min(100, metrics.m)}
            value={Math.min(hammingDist, Math.min(100, metrics.m))}
            onChange={e => setHammingDist(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
          <div className="text-[10px] text-[#777777]">
            β = 1 − d/m = <strong className="text-[#f5f5f5]">{metrics.beta.toFixed(6)}</strong>
          </div>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2">
          <label className="text-[#888888] flex justify-between">
            <span>Nivel de Cantor (n)</span>
            <strong className="text-[#00ffcc]">{cantorDepth}</strong>
          </label>
          <input
            type="range"
            min={1}
            max={8}
            value={cantorDepth}
            onChange={e => setCantorDepth(Number(e.target.value))}
            className="w-full accent-[#00ffcc]"
          />
          <div className="text-[10px] text-[#777777]">
            {metrics.cantorIntervals} intervalos de longitud 1/{metrics.cantorDenominator}
          </div>
        </div>
      </div>

      {/* Results Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3.5 space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 text-cyan-400" />
            <span>Semejanza β</span>
          </div>
          <div className="text-lg font-black text-cyan-300">{metrics.beta.toFixed(4)}</div>
          <div className="text-[10px] text-[#777777]">1 − {metrics.d}/{metrics.m}</div>
        </div>

        <div className={`rounded-xl p-3.5 space-y-1 border ${metrics.passesH ? 'bg-[#091a12] border-[#14422b]' : 'bg-[#1a0d10] border-[#4d1a24]'}`}>
          <div className="text-[#b0b0b0]">Núcleo H = {H_THRESHOLD}</div>
          <div className={`text-sm font-black ${metrics.passesH ? 'text-[#00ffcc]' : 'text-rose-400'}`}>
            {metrics.passesH ? 'ADMITIDO' : 'FUERA DE UMBRAL'}
          </div>
          <div className="text-[10px] text-[#888888]">
            Límite ⌊m/5000⌋ = {metrics.maxCoreD} discrep.
          </div>
        </div>

        <div className={`rounded-xl p-3.5 space-y-1 border ${metrics.passesEps ? 'bg-[#091a12] border-[#14422b]' : 'bg-[#1a0d10] border-[#4d1a24]'}`}>
          <div className="text-[#b0b0b0]">Umbral ε = {EPS_THRESHOLD}</div>
          <div className={`text-sm font-black ${metrics.passesEps ? 'text-[#00ffcc]' : 'text-rose-400'}`}>
            {metrics.passesEps ? 'ADMITIDO' : 'FUERA DE UMBRAL'}
          </div>
          <div className="text-[10px] text-[#888888]">
            Límite ⌊3m/500⌋ = {metrics.maxEpsD} discrep.
          </div>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3.5 space-y-1">
          <div className="text-[#777777]">Conjunto Finito de Cantor</div>
          <div className="text-sm font-black text-[#ff8c00]">{metrics.cantorIntervals} intervalos</div>
          <div className="text-[10px] text-[#888888]">Longitud 1/{metrics.cantorDenominator}</div>
        </div>
      </div>

      {/* Real Web Crypto AES-256-GCM Test */}
      <div className="bg-[#050505] border border-[#1f1f1f] rounded-xl p-4 space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#f5f5f5]">
            <Lock className="w-4 h-4 text-[#ff8c00]" />
            <span>Prueba Criptográfica AES-256-GCM (Web Crypto API)</span>
          </div>
          <button
            type="button"
            onClick={handleRunAesTest}
            disabled={cryptoBusy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cryptoBusy ? 'animate-spin' : ''}`} />
            <span>{cryptoBusy ? 'Cifrando...' : 'Ejecutar Cifrado / Descifrado'}</span>
          </button>
        </div>

        <input
          type="text"
          value={sampleText}
          onChange={e => setSampleText(e.target.value)}
          className="w-full bg-[#0d0d0d] border border-[#222222] rounded-lg px-3 py-2 text-[#e0e0e0] outline-none focus:border-[#FF4400]"
          placeholder="Texto sintético para cifrar localmente..."
        />

        {cryptoState && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-lg p-3 space-y-1">
              <div className="text-[#888888] text-[10px]">IV (12 bytes) &amp; Ciphertext Hex</div>
              <div className="text-[10px] text-[#ff8c00] break-all">IV: {cryptoState.ivHex}</div>
              <div className="text-[10px] text-cyan-300 break-all">CT: {cryptoState.cipherHex}</div>
            </div>
            <div className="bg-[#091a12] border border-[#14422b] rounded-lg p-3 space-y-1">
              <div className="text-[#00ffcc] text-[10px] flex items-center gap-1 font-bold">
                <Unlock className="w-3 h-3" />
                <span>Texto Descifrado Verificado</span>
              </div>
              <div className="text-[#e0e0e0] break-words">{cryptoState.decrypted}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

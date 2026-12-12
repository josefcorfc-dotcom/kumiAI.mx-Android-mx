import React, { useState, useEffect } from 'react';
import { Lock, Cpu, TestTube, Database, ExternalLink, RefreshCw, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { EngineConfig, TrinitarianState } from '../types';

interface TrinitarianControlPanelProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const TrinitarianControlPanel: React.FC<TrinitarianControlPanelProps> = ({ config, onAddLog }) => {
  const [trinitarian, setTrinitarian] = useState<TrinitarianState>({
    cryptai: {
      map: "CML Chaotic Vector Map",
      entropy: 0.9940,
      status: "ESTABLE",
      uniformity: "ℵ₁ Transfinite"
    },
    genai: {
      engine: "KUMI Engine v26.2",
      patchesCount: 0,
      mode: "Reparación Recursiva Ininterrumpida",
      lastPatch: "CML-REPAIR-01_KUMI_ENGINE"
    },
    testai: {
      sandbox: "Sandbox 1MB",
      status: "VIGILANDO",
      telemetry: "GCS Active Sync",
      cosineDistance: 0.0021
    }
  });

  const [isPatching, setIsPatching] = useState(false);

  // Poll or auto-simulate entropy flux
  useEffect(() => {
    const interval = setInterval(() => {
      const entropy = Number((0.89 + Math.random() * 0.108).toFixed(4));
      setTrinitarian(prev => ({
        ...prev,
        cryptai: {
          ...prev.cryptai,
          entropy,
          status: entropy > 0.925 ? "ESTABLE" : "Urgente: Reparación CML"
        }
      }));

      if (entropy < 0.92) {
        onAddLog('WARN', `CryptAI: Umbral de entropía bajo (${entropy}). Actuando GenAI...`);
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [onAddLog]);

  const handleInjectPatch = () => {
    setIsPatching(true);
    onAddLog('INFO', 'GenAI: Inyectando parche recursivo CML-REPAIR-01 en Kumi-engine...');
    setTimeout(() => {
      setTrinitarian(prev => ({
        ...prev,
        cryptai: { ...prev.cryptai, entropy: 0.9965, status: "ESTABLE" },
        genai: { ...prev.genai, patchesCount: prev.genai.patchesCount + 1 },
        testai: { ...prev.testai, status: "VALIDANDO" }
      }));
      onAddLog('SUCCESS', 'Parche inyectado. TestAI verificó distancia de coseno en 0.0012.');
      setIsPatching(false);
      setTimeout(() => {
        setTrinitarian(prev => ({
          ...prev,
          testai: { ...prev.testai, status: "VIGILANDO" }
        }));
      }, 2000);
    }, 1200);
  };

  return (
    <div id="trinitarian-control-panel" className="space-y-6">
      
      {/* Top 3 Cards Grid (CryptAI - GenAI - TestAI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Card 1: CryptAI */}
        <div className="bg-[#0b0f19] p-5 rounded-2xl border-l-4 border-[#0284c7] border border-[#1e293b] space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-[#0284c7]" />
              <h4 className="font-bold text-[#38bdf8] text-sm font-mono">🔐 CryptAI</h4>
            </div>
            <span className="text-[10px] font-mono text-[#94a3b8] bg-[#1e293b] px-2 py-0.5 rounded">
              {trinitarian.cryptai.map}
            </span>
          </div>
          <p className="text-xs text-[#94a3b8] font-mono">
            Mapeo caótico y entropía vectorial activa (Uniforme ℵ₁).
          </p>
          <div className="font-mono text-sm text-[#34d399] bg-[#020617] p-2.5 rounded-lg border border-[#1e293b] flex items-center justify-between">
            <span>Entropía: <strong className="text-[#38bdf8]">{trinitarian.cryptai.entropy}</strong></span>
            <span className={`text-[10px] px-2 py-0.5 rounded ${trinitarian.cryptai.entropy > 0.925 ? 'bg-[#064e3b] text-[#34d399]' : 'bg-[#881337] text-[#fda4af] animate-pulse'}`}>
              {trinitarian.cryptai.status}
            </span>
          </div>
        </div>

        {/* Card 2: GenAI */}
        <div className="bg-[#061612] p-5 rounded-2xl border-l-4 border-[#10b981] border border-[#064e3b] space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-[#10b981]" />
              <h4 className="font-bold text-[#34d399] text-sm font-mono">⚡ GenAI</h4>
            </div>
            <span className="text-[10px] font-mono text-[#94a3b8] bg-[#064e3b] px-2 py-0.5 rounded text-[#34d399]">
              {trinitarian.genai.engine}
            </span>
          </div>
          <p className="text-xs text-[#94a3b8] font-mono">
            Reparación recursiva e inyección de parches.
          </p>
          <div className="font-mono text-sm text-[#ffffff] bg-[#020617] p-2.5 rounded-lg border border-[#064e3b] flex items-center justify-between">
            <span>Parches: <strong className="text-[#34d399]">{trinitarian.genai.patchesCount}</strong></span>
            <button
              onClick={handleInjectPatch}
              disabled={isPatching}
              className="text-[10px] bg-[#10b981] hover:bg-[#059669] text-[#020617] font-bold px-2 py-1 rounded transition active:scale-95 disabled:opacity-50"
            >
              {isPatching ? 'Reparando...' : 'Aplicar Parche'}
            </button>
          </div>
        </div>

        {/* Card 3: TestAI */}
        <div className="bg-[#1a0c10] p-5 rounded-2xl border-l-4 border-[#f43f5e] border border-[#881337] space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TestTube className="w-4 h-4 text-[#f43f5e]" />
              <h4 className="font-bold text-[#fda4af] text-sm font-mono">🧪 TestAI</h4>
            </div>
            <span className="text-[10px] font-mono text-[#94a3b8] bg-[#4c0519] px-2 py-0.5 rounded text-[#fda4af]">
              {trinitarian.testai.sandbox}
            </span>
          </div>
          <p className="text-xs text-[#94a3b8] font-mono">
            Validación topológica y telemetría GCS.
          </p>
          <div className="font-mono text-sm text-[#fda4af] bg-[#020617] p-2.5 rounded-lg border border-[#881337] flex items-center justify-between">
            <span>ESTADO: <strong className="text-[#f43f5e]">{trinitarian.testai.status}</strong></span>
            <span className="text-[10px] text-[#94a3b8]">d_cos: {trinitarian.testai.cosineDistance}</span>
          </div>
        </div>

      </div>

      {/* Repositories & Evidence Metadata Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono">
        
        {/* Left: Repo links */}
        <div className="bg-[#0d0d0d] p-5 rounded-2xl border border-[#1a1a1a] space-y-3">
          <h3 className="text-xs font-bold text-[#888888] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 bg-[#38bdf8] rounded-full"></span>
            Repositorios y Enlaces Oficiales KUMI-AI
          </h3>
          <div className="space-y-2 text-xs text-[#38bdf8]">
            <p className="truncate flex items-center gap-2">
              <span>• GitHub:</span>
              <a
                href={config?.githubRepo || "https://github.com/josefcorfc-dotcom/Kumi-engine.git"}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#7dd3fc] flex items-center gap-1"
              >
                josefcorfc-dotcom/Kumi-engine.git
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
            <p className="truncate flex items-center gap-2">
              <span>• Gist Hub:</span>
              <a
                href={config?.gistHubUrl || "https://gist.github.com/josefcorfc-dotcom"}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#7dd3fc] flex items-center gap-1"
              >
                gist.github.com/josefcorfc-dotcom
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
            <p className="truncate text-[#888888]">
              • Paquete Android: <span className="text-[#ffffff] font-semibold">{config?.androidPackage || "Kumi_ai.mx"}</span>
            </p>
          </div>
        </div>

        {/* Right: GCS Evidence & Storage Buckets */}
        <div className="bg-[#0d0d0d] p-5 rounded-2xl border border-[#1a1a1a] space-y-3">
          <h3 className="text-xs font-bold text-[#888888] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 bg-[#34d399] rounded-full"></span>
            Evidencia Criptográfica y Google Cloud Storage
          </h3>
          <div className="space-y-1.5 text-xs text-[#cccccc]">
            <p>• Bucket Gold: <span className="text-[#38bdf8]">{config?.gcsBuckets?.gold || "gs://datos-gold-ℵ1-976/"}</span></p>
            <p>• Bucket Ghost: <span className="text-[#888888]">{config?.gcsBuckets?.ghost || "gs://kumi-ghost-alef-g6-000155"}</span></p>
            <p>• Evidencia: <span className="text-[#34d399]">{config?.gcsBuckets?.evidence || "evidencia_real_20260601.tar.gz"}</span></p>
            <p className="truncate text-[11px]">
              • Hash Custodia: <span className="text-[#fbbf24]">{config?.gcsBuckets?.custodyHash || "f1e2d3c4b5a6...d2e3"}</span>
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

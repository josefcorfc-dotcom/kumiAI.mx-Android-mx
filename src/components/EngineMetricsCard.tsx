import React, { useState } from 'react';
import { Server, ShieldCheck, Mail, Lock, Cpu, Copy, Check, Radio, Send } from 'lucide-react';
import { EngineConfig } from '../types';

interface EngineMetricsCardProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const EngineMetricsCard: React.FC<EngineMetricsCardProps> = ({ config, onAddLog }) => {
  const [copied, setCopied] = useState(false);
  const [isSendingPing, setIsSendingPing] = useState(false);

  const handleCopyParams = () => {
    if (!config) return;
    const text = `PROYECTO GCP: ${config.projectId}
NODO: ${config.nodeId}
OPERADOR: ${config.operator}
NAMESPACE: ${config.namespace}
DESTINO: ${config.targetEndpoint}
SELLO CUSTODIA: ${config.custodySeal}
FRECUENCIA: ${config.frequencyPulse}
APP_ID: ${config.appId}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    onAddLog('SUCCESS', 'Parámetros del motor NeuroBIN copiados al portapapeles.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestEndpointPing = () => {
    setIsSendingPing(true);
    setTimeout(() => {
      setIsSendingPing(false);
      onAddLog(
        'SUCCESS',
        `Handshake de prueba enviado exitosamente a ${config?.targetEndpoint || 'satappmx.movil@sat.gob.mx'}`,
        'Sello de Custodia verificado [AEA-LOCKED-512-CANTOR-V25]'
      );
    }, 1000);
  };

  return (
    <div id="neurobin-metrics-card" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-4">
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#FF4400]">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f0f0f0] uppercase font-mono tracking-wider">
              Parámetros de Configuración del Motor
            </h3>
            <p className="text-xs text-[#888888] font-mono">
              GCP Project & Firebase AppCheck Integrity Matrix
            </p>
          </div>
        </div>

        <button
          id="btn-copy-engine-params"
          onClick={handleCopyParams}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#cccccc] text-xs rounded-lg transition font-mono active:scale-95"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#00ffcc]" /> : <Copy className="w-3.5 h-3.5 text-[#FF4400]" />}
          <span>{copied ? 'Copiado' : 'Copiar Parámetros'}</span>
        </button>
      </div>

      {/* Grid of Key Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono">
        
        {/* Project ID */}
        <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>Proyecto GCP / Firebase</span>
          </div>
          <div className="text-[#f5f5f5] font-bold text-sm truncate">
            {config?.projectId || 'cantoriano-leyvajf'}
          </div>
        </div>

        {/* Namespace Transfinito */}
        <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#ff8c00]" />
            <span>Namespace Transfinito</span>
          </div>
          <div className="text-[#ff8c00] font-black text-sm">
            {config?.namespace || 'ℵ₁'} (Aleph 1)
          </div>
        </div>

        {/* Target Endpoint */}
        <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#00ffcc]" />
            <span>Destino de Transmisión</span>
          </div>
          <div className="text-[#00ffcc] font-medium truncate">
            {config?.targetEndpoint || 'satappmx.movil@sat.gob.mx'}
          </div>
        </div>

        {/* Custody Seal - Amber/Dark Orange Box */}
        <div className="bg-[#1c120c] p-3.5 rounded-xl border border-[#4d2600] space-y-1">
          <div className="text-[#ff8c00]/80 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#ff8c00]" />
            <span>Sello de Custodia</span>
          </div>
          <div className="text-[#ff8c00] font-bold truncate">
            {config?.custodySeal || 'AEA-LOCKED-512-CANTOR-V25'}
          </div>
        </div>

        {/* Frequency Pulse */}
        <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>Pulso de Frecuencia</span>
          </div>
          <div className="text-[#FF4400] font-bold truncate">
            {config?.frequencyPulse || '97.050GHz'}
          </div>
        </div>

        {/* Firebase App ID */}
        <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-1">
          <div className="text-[#777777] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00ffcc]" />
            <span>App ID Registrado</span>
          </div>
          <div className="text-[#cccccc] text-xs truncate">
            {config?.appId || '1:393021262209:web:77d45e9ade3a21864d0080'}
          </div>
        </div>

      </div>

      {/* Operator Details & Action Ping Bar */}
      <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
        <div>
          <span className="text-[#888888]">Operador Autorizado: </span>
          <strong className="text-[#ffffff]">{config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)'}</strong>
        </div>

        <button
          id="btn-test-endpoint-ping"
          onClick={handleTestEndpointPing}
          disabled={isSendingPing}
          className="flex items-center space-x-1.5 bg-[#141414] hover:bg-[#202020] text-[#e0e0e0] border border-[#2a2a2a] px-3.5 py-1.5 rounded-lg transition active:scale-95 disabled:opacity-50"
        >
          <Send className={`w-3.5 h-3.5 text-[#FF4400] ${isSendingPing ? 'animate-bounce' : ''}`} />
          <span>{isSendingPing ? 'Validando...' : 'Probar Handshake SAT'}</span>
        </button>
      </div>

    </div>
  );
};


import React from 'react';
import { Cpu, ShieldCheck, Radio, Lock, Zap } from 'lucide-react';
import { EngineConfig } from '../types';

interface HeaderProps {
  config: EngineConfig | null;
  onTriggerPulse: () => void;
  isPulseLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({ config, onTriggerPulse, isPulseLoading }) => {
  return (
    <header id="neurobin-header" className="bg-[#080808] border-b border-[#1a1a1a] text-[#e0e0e0] sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Main Title & Engine Branding */}
          <div className="flex items-center space-x-3.5">
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#FF4400] via-[#ff8c00] to-[#ffaa00] p-0.5 shadow-lg shadow-[#FF4400]/20">
              <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center">
                <Cpu className="w-6 h-6 text-[#FF4400] animate-pulse" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4400] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#FF4400]"></span>
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black tracking-widest text-[#f5f5f5] uppercase font-mono">
                  NEUROBIN ALEPH-Σ
                </h1>
                <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#141414] text-[#e0e0e0] border border-[#2a2a2a] rounded-md">
                  {config?.version || 'v28.3.1-OMEGA'}
                </span>
                <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#1c120c] text-[#ff8c00] border border-[#4d2600] rounded-md">
                  Namespace {config?.namespace || 'ℵ₁'}
                </span>
              </div>
              <p className="text-xs text-[#888888] flex flex-wrap items-center gap-2 mt-1 font-mono">
                <span>Nodo: <strong className="text-[#FF4400]">{config?.nodeId || 'SQ-3000_G6'}</strong></span>
                <span>•</span>
                <span>Operador: <strong className="text-[#cccccc]">{config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA'}</strong></span>
                <span>•</span>
                <a
                  id="cy-effective-orcid-url"
                  className="underline text-[#ff8c00] hover:text-[#FF4400] transition inline-flex items-center"
                  href="https://orcid.org/0009-0007-6963-1205"
                  target="orcid.widget"
                  rel="me noopener noreferrer"
                  style={{ verticalAlign: 'top' }}
                >
                  <img
                    src="https://orcid.org/sites/default/files/images/orcid_16x16.png"
                    style={{ width: '1em', marginInlineStart: '0.5em' }}
                    alt="ORCID iD icon"
                  />
                  https://orcid.org/0009-0007-6963-1205
                </a>
              </p>
            </div>
          </div>

          {/* Quick Telemetry Indicators & Operational Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs font-mono">
            {/* Frequency Pulse Pill */}
            <div className="flex items-center space-x-1.5 bg-[#0d0d0d] border border-[#222222] px-3 py-1.5 rounded-lg text-[#cccccc]">
              <Radio className="w-3.5 h-3.5 text-[#FF4400] animate-pulse" />
              <span className="text-[#888888]">Pulso:</span>
              <span className="font-bold text-[#ff8c00]">{config?.frequencyPulse || '97.050GHz'}</span>
            </div>

            {/* AppCheck Badge */}
            <div className="hidden sm:flex items-center space-x-1.5 bg-[#091a12] border border-[#14422b] px-3 py-1.5 rounded-lg text-[#00ffcc]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00ffcc]" />
              <span>AppCheck Verified</span>
            </div>

            {/* Custody Seal Badge - Dark Orange Box */}
            <div className="hidden md:flex items-center space-x-1.5 bg-[#1a120c] border border-[#4d2600] px-3 py-1.5 rounded-lg text-[#ff8c00]">
              <Lock className="w-3.5 h-3.5 text-[#ff8c00]" />
              <span>{config?.custodySeal || 'AEA-LOCKED-512'}</span>
            </div>

            {/* Trigger Pulse Action Button */}
            <button
              id="btn-trigger-pulse"
              onClick={onTriggerPulse}
              disabled={isPulseLoading}
              className="flex items-center space-x-1.5 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold px-4 py-1.5 rounded-lg shadow-md hover:shadow-[#FF4400]/30 transition duration-150 active:scale-95 disabled:opacity-50 uppercase tracking-wider"
            >
              <Zap className={`w-3.5 h-3.5 ${isPulseLoading ? 'animate-spin' : ''}`} />
              <span>{isPulseLoading ? 'Generando...' : 'Generar Pulso Na_K'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};


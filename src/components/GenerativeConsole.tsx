import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Send, Sparkles, Volume2, Cpu, Zap } from 'lucide-react';
import { ChatMessage } from '../types';

interface GenerativeConsoleProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  onSynthesizeText: (text: string) => void;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const PRESET_COMMANDS = [
  "Ejecutar pulso Na_K_97.050GHz_VIVA y validar telemetría",
  "Sincronizar Namespace Transfinito ℵ₁ con el sello AEA-LOCKED-512",
  "Auditar conexión con el endpoint satappmx.movil@sat.gob.mx",
  "Generar informe de espectro PCM 16-bit a 24kHz para el Nodo SQ-3000_G6"
];

export const GenerativeConsole: React.FC<GenerativeConsoleProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onSynthesizeText,
}) => {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const query = inputText.trim();
    setInputText('');
    await onSendMessage(query);
  };

  const handlePresetClick = async (cmd: string) => {
    if (isLoading) return;
    await onSendMessage(cmd);
  };

  return (
    <div id="neurobin-generative-console" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-4 flex flex-col h-[520px]">
      
      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#FF4400]">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] flex items-center gap-2 font-mono uppercase tracking-wider">
              Consola Transfinita de IA Gemini
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#141414] text-[#e0e0e0] border border-[#2a2a2a] rounded">
                gemini-3.6-flash
              </span>
            </h3>
            <p className="text-xs text-[#888888] font-mono">
              Consultas en vivo al Núcleo NeuroBIN ALEPH-Σ v28.3.1-OMEGA
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-2 text-xs font-mono text-[#aaaaaa] bg-[#050505] px-3 py-1.5 rounded-lg border border-[#1a1a1a]">
          <Cpu className="w-3.5 h-3.5 text-[#00ffcc] animate-pulse" />
          <span>Core Status: ONLINE</span>
        </div>
      </div>

      {/* Preset Command Shortcuts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin font-mono">
        <span className="text-[11px] text-[#777777] shrink-0">Comandos Rápides:</span>
        {PRESET_COMMANDS.map((cmd, idx) => (
          <button
            key={idx}
            onClick={() => handlePresetClick(cmd)}
            disabled={isLoading}
            className="shrink-0 px-2.5 py-1 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#ff8c00] hover:text-[#FF4400] text-[11px] rounded-md transition font-mono active:scale-95 disabled:opacity-50"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Message Output Thread */}
      <div className="flex-1 overflow-y-auto space-y-3.5 p-3.5 bg-[#050505] rounded-xl border border-[#1a1a1a] font-mono text-xs">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#666666] space-y-2 p-6 text-center">
            <Sparkles className="w-8 h-8 text-[#FF4400] animate-pulse" />
            <p className="text-[#e0e0e0] font-bold">Consola NeuroBIN Aleph-Σ Lista</p>
            <p className="text-xs max-w-md text-[#888888]">
              Escriba una instrucción o haga clic en un comando rápido arriba para interactuar con la red transfinita.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col space-y-1.5 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center space-x-1.5 text-[10px] text-[#777777] font-mono">
                <span>{msg.role === 'user' ? 'OPERADOR' : 'NEUROBIN AI CORE'}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
                {msg.isSimulated && (
                  <span className="text-[#ff8c00]">[SIMULACIÓN]</span>
                )}
              </div>

              <div
                className={`max-w-[88%] p-3.5 rounded-xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#1a0e08] border border-[#4d2600] text-[#ffd4c2] rounded-br-none'
                    : 'bg-[#111111] border border-[#222222] text-[#e0e0e0] rounded-bl-none shadow-md'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

                {/* Audio playback button for model responses */}
                {msg.role === 'model' && (
                  <div className="mt-2.5 pt-2 border-t border-[#222222] flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[#777777] flex items-center gap-1">
                      <Zap className="w-3 h-3 text-[#FF4400]" />
                      Pulso: {msg.pulseId || 'Na_K_97.050GHz_VIVA'}
                    </span>

                    <button
                      onClick={() => onSynthesizeText(msg.content)}
                      className="flex items-center space-x-1 text-[11px] font-mono text-[#00ffcc] hover:text-[#52ffe0] bg-[#050505] hover:bg-[#141414] px-2.5 py-1 rounded border border-[#222222] transition"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Escuchar Voz</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center space-x-2 text-[#FF4400] text-xs font-mono p-3 bg-[#111111] border border-[#222222] rounded-xl w-fit animate-pulse">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Procesando en la Red Transfinita ℵ₁...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Prompt Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 font-mono">
        <input
          id="input-console-message"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escriba un comando para el motor NeuroBIN ALEPH-Σ..."
          disabled={isLoading}
          className="flex-1 bg-[#050505] border border-[#222222] text-[#e0e0e0] text-xs rounded-xl p-3 focus:border-[#FF4400] focus:ring-1 focus:ring-[#FF4400] outline-none font-sans"
        />

        <button
          id="btn-send-console-message"
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] p-3 rounded-xl transition active:scale-95 disabled:opacity-50 shrink-0 font-bold"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};


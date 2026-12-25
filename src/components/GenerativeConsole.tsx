import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Terminal, Send, Sparkles, Volume2, Cpu, Zap, ShieldAlert, Download, WifiOff } from 'lucide-react';
import { ChatMessage } from '../types';

interface GenerativeConsoleProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, options?: { demoOffline?: boolean }) => Promise<void>;
  isLoading: boolean;
  onSynthesizeText: (text: string) => void;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const MAX_PROMPT_BYTES = 32000;
const CREDENTIAL_PATTERN = /(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z._-]{20,}|sk-[0-9A-Za-z_-]{20,}|GEMINI_API_KEY\s*=)/i;

const PRESET_COMMANDS = [
  "Ejecutar pulso Na_K_97.050GHz_VIVA y validar telemetría",
  "Sincronizar Namespace Transfinito ℵ₁ con el sello AEA-LOCKED-512",
  "Auditar conexión con el endpoint satappmx.movil@sat.gob.mx",
  "Generar informe de espectro PCM 16-bit a 24kHz para el Nodo MX-SQ-3000_G6",
  "Revisar piloto OPPO A40 (CPH2669, API 34, arm64-v8a) y NDK 21.3.6528147"
];

export const GenerativeConsole: React.FC<GenerativeConsoleProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onSynthesizeText,
  onAddLog,
}) => {
  const [inputText, setInputText] = useState('');
  const [allowSend, setAllowSend] = useState(true);
  const [demoOffline, setDemoOffline] = useState(false);
  const [guardError, setGuardError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const utf8Bytes = useMemo(() => new TextEncoder().encode(inputText).length, [inputText]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const validatePrompt = (text: string): string | null => {
    const bytes = new TextEncoder().encode(text).length;
    if (bytes > MAX_PROMPT_BYTES) {
      return `Entrada bloqueada: ${bytes.toLocaleString()} bytes excede el límite de ${MAX_PROMPT_BYTES.toLocaleString()} bytes UTF-8.`;
    }
    if (CREDENTIAL_PATTERN.test(text)) {
      return 'Bloqueo preventivo: se detectó un posible token o clave API en el mensaje. Revócala y usa variables de entorno.';
    }
    return null;
  };

  const dispatchQuery = async (query: string) => {
    const validationErr = validatePrompt(query);
    if (validationErr) {
      setGuardError(validationErr);
      onAddLog('WARN', 'Consulta bloqueada por control de seguridad Kumi · Gemini', validationErr);
      return;
    }
    if (!demoOffline && !allowSend) {
      setGuardError('Envío en red desactivado (--allow-send = false). Activa --allow-send o usa Modo --demo local.');
      return;
    }
    setGuardError(null);
    await onSendMessage(query, { demoOffline });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const query = inputText.trim();
    const validationErr = validatePrompt(query);
    if (validationErr) {
      setGuardError(validationErr);
      onAddLog('WARN', 'Consulta bloqueada por control de seguridad Kumi · Gemini', validationErr);
      return;
    }
    if (!demoOffline && !allowSend) {
      setGuardError('Envío en red desactivado (--allow-send = false). Activa --allow-send o usa Modo --demo local.');
      return;
    }
    setInputText('');
    await dispatchQuery(query);
  };

  const handlePresetClick = async (cmd: string) => {
    if (isLoading) return;
    await dispatchQuery(cmd);
  };

  const handleExportTranscript = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode: demoOffline ? 'demo_offline' : 'server_proxy',
      maxPromptBytes: MAX_PROMPT_BYTES,
      messages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kumi_gemini_sesion_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('SUCCESS', 'Sesión de consola exportada en formato JSON.');
  };

  return (
    <div id="neurobin-generative-console" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-3 flex flex-col h-[560px]">
      
      {/* Console Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#FF4400]">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] flex items-center gap-2 font-mono uppercase tracking-wider">
              Consola Transfinita Kumi · Gemini
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#141414] text-[#e0e0e0] border border-[#2a2a2a] rounded">
                server-side proxy
              </span>
            </h3>
            <p className="text-xs text-[#888888] font-mono">
              Sin claves API en cliente • Límite 32,000 bytes UTF-8
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportTranscript}
            disabled={messages.length === 0}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono rounded-lg bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#cccccc] disabled:opacity-40 transition"
            title="Exportar historial en JSON"
          >
            <Download className="w-3 h-3 text-[#FF4400]" />
            <span>JSON</span>
          </button>
          <div className="hidden sm:flex items-center space-x-1.5 text-[11px] font-mono text-[#aaaaaa] bg-[#050505] px-2.5 py-1 rounded-lg border border-[#1a1a1a]">
            {demoOffline ? (
              <>
                <WifiOff className="w-3 h-3 text-amber-400" />
                <span className="text-amber-300">OFFLINE</span>
              </>
            ) : (
              <>
                <Cpu className="w-3 h-3 text-[#00ffcc] animate-pulse" />
                <span>ONLINE</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Safety Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono bg-[#050505] border border-[#1a1a1a] rounded-lg px-3 py-2">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#cccccc]">
            <input
              type="checkbox"
              checked={allowSend}
              onChange={(e) => setAllowSend(e.target.checked)}
              className="accent-[#FF4400]"
            />
            <span>--allow-send</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#cccccc]">
            <input
              type="checkbox"
              checked={demoOffline}
              onChange={(e) => setDemoOffline(e.target.checked)}
              className="accent-amber-400"
            />
            <span>--demo (local sin red)</span>
          </label>
        </div>
        <span className={utf8Bytes > MAX_PROMPT_BYTES ? 'text-rose-400 font-bold' : 'text-[#888888]'}>
          {utf8Bytes.toLocaleString()} / {MAX_PROMPT_BYTES.toLocaleString()} B UTF-8
        </span>
      </div>

      {/* Preset Command Shortcuts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin font-mono">
        <span className="text-[11px] text-[#777777] shrink-0">Comandos Rápidos:</span>
        {PRESET_COMMANDS.map((cmd, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handlePresetClick(cmd)}
            disabled={isLoading}
            className="shrink-0 px-2.5 py-1 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#ff8c00] hover:text-[#FF4400] text-[11px] rounded-md transition font-mono active:scale-95 disabled:opacity-50"
          >
            {cmd}
          </button>
        ))}
      </div>

      {guardError && (
        <div className="flex items-start gap-2 text-[11px] font-mono bg-[#1a0d10] border border-[#4d1a24] text-rose-300 rounded-lg px-3 py-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{guardError}</span>
        </div>
      )}

      {/* Message Output Thread */}
      <div className="flex-1 overflow-y-auto space-y-3.5 p-3.5 bg-[#050505] rounded-xl border border-[#1a1a1a] font-mono text-xs">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#666666] space-y-2 p-6 text-center">
            <Sparkles className="w-8 h-8 text-[#FF4400] animate-pulse" />
            <p className="text-[#e0e0e0] font-bold">Consola NeuroBIN Aleph-Σ Lista</p>
            <p className="text-xs max-w-md text-[#888888]">
              Escriba una instrucción o haga clic en un comando rápido arriba. La validación preventiva bloquea claves API accidentales.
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
                  <span className="text-[#ff8c00]">[SIMULACIÓN LOCAL]</span>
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
                  <div className="mt-2.5 pt-2 border-t border-[#222222] flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#777777] flex items-center gap-1">
                      <Zap className="w-3 h-3 text-[#FF4400]" />
                      Pulso: {msg.pulseId || 'Na_K_97.050GHz_VIVA'}
                    </span>

                    <button
                      type="button"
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
          onChange={(e) => {
            setInputText(e.target.value);
            if (guardError) setGuardError(null);
          }}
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



import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { AudioWaveformVisualizer } from './components/AudioWaveformVisualizer';
import { EngineMetricsCard } from './components/EngineMetricsCard';
import { GenerativeConsole } from './components/GenerativeConsole';
import { SwiftCodeInspector } from './components/SwiftCodeInspector';
import { SystemLogsPanel } from './components/SystemLogsPanel';
import { Video8kMatrixInspector } from './components/Video8kMatrixInspector';
import { TrinitarianControlPanel } from './components/TrinitarianControlPanel';
import { AndroidAdkConsole } from './components/AndroidAdkConsole';
import { NeuroBinProposalPanel } from './components/NeuroBinProposalPanel';
import { TetraPlanarPanel } from './components/TetraPlanarPanel';
import { PilotDevicePanel } from './components/PilotDevicePanel';
import { FourLayerDemoPanel } from './components/FourLayerDemoPanel';
import { AndroidGeminiBridgePanel } from './components/AndroidGeminiBridgePanel';
import { PolicyPanel } from './components/PolicyPanel';
import { EngineConfig, SystemLog, ChatMessage } from './types';
import { Terminal, Radio, Server, FileCode, Activity, Tv, Package, Shield, ShieldCheck, FileText, Layers, Smartphone, Cpu, Sparkles } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<EngineConfig | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPulseLoading, setIsPulseLoading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'policy' | 'bridge' | 'console' | 'adk' | 'trinitarian' | 'audio' | 'swift' | 'logs' | 'video8k' | 'proposal' | 'tetraplanar' | 'pilot' | 'fourlayer'>('bridge');

  // Fetch initial system config & logs
  useEffect(() => {
    fetchConfig();
    fetchLogs();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      }
    } catch (err) {
      console.error("Error fetching config:", err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/logs');
      if (res.ok) {
        const data = await res.json();
        if (data.logs) setLogs(data.logs);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    }
  };

  const handleAddLog = (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => {
    const newLog: SystemLog = {
      id: String(Date.now() + Math.random()),
      timestamp: new Date().toISOString(),
      level,
      message,
      details
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Trigger frequency pulse endpoint
  const handleTriggerPulse = async () => {
    setIsPulseLoading(true);
    try {
      const res = await fetch('/api/pulse', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.log) {
        setLogs(prev => [data.log, ...prev]);
      }
    } catch (err: any) {
      handleAddLog('WARN', 'Error ejecutando pulso de frecuencia', err?.message);
    } finally {
      setIsPulseLoading(false);
    }
  };

  // Send message to Gemini AI Generative Chat (supports local --demo offline mode)
  const handleSendMessage = async (text: string, options?: { demoOffline?: boolean }) => {
    const userMsg: ChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);

    if (options?.demoOffline) {
      const localReply: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'model',
        content: 'SIMULACIÓN LOCAL: no se envió tu consulta ni se generó una respuesta con Gemini.',
        timestamp: new Date().toLocaleTimeString(),
        isSimulated: true,
        pulseId: 'DEMO_OFFLINE_LOCAL'
      };
      setMessages(prev => [...prev, localReply]);
      handleAddLog('INFO', 'Consulta ejecutada en modo --demo (sin red)', text.substring(0, 60));
      return;
    }

    setIsChatLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error procesando respuesta Gemini');
      }

      const modelMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'model',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString(),
        isSimulated: data.isSimulated,
        pulseId: data.pulse
      };

      setMessages(prev => [...prev, modelMsg]);

    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'model',
        content: `⚠️ Error de comunicación con la red: ${err?.message || 'Fallo desconocido'}.`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMsg]);
      handleAddLog('WARN', 'Fallo en la consulta de consola', err?.message);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Synthesize text via Gemini TTS trigger
  const handleSynthesizeText = async (text: string) => {
    try {
      handleAddLog('INFO', 'Iniciando reproducción de voz para el mensaje seleccionado...');
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.substring(0, 300), voiceName: 'Zephyr' })
      });

      const data = await res.json();
      if (data.audioBase64) {
        // Play audio via AudioContext
        const binaryString = window.atob(data.audioBase64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const int16Array = new Int16Array(bytes.buffer);
        const float32Array = new Float32Array(int16Array.length);
        for (let i = 0; i < int16Array.length; i++) {
          float32Array[i] = int16Array[i] / 32768.0;
        }

        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: 24000 });
        const audioBuffer = ctx.createBuffer(1, float32Array.length, 24000);
        audioBuffer.getChannelData(0).set(float32Array);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start(0);
        handleAddLog('PULSE', 'Voz sintetizada emitida a 24kHz.');
      } else {
        // Fallback Web Speech
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const ut = new SpeechSynthesisUtterance(text.substring(0, 300));
          ut.lang = 'es-MX';
          window.speechSynthesis.speak(ut);
        }
      }
    } catch (e: any) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const ut = new SpeechSynthesisUtterance(text.substring(0, 300));
        ut.lang = 'es-MX';
        window.speechSynthesis.speak(ut);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-sans flex flex-col selection:bg-[#FF4400] selection:text-[#050505]">
      
      {/* Top Main Navigation Header */}
      <Header
        config={config}
        onTriggerPulse={handleTriggerPulse}
        isPulseLoading={isPulseLoading}
      />

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Top Parameters Grid */}
        <EngineMetricsCard
          config={config}
          onAddLog={handleAddLog}
        />

        {/* Tab Selector for Mobile / Desktop View Focus */}
        <div className="flex items-center space-x-2 border-b border-[#1a1a1a] pb-2 font-mono overflow-x-auto">
          <button
            id="tab-policy"
            onClick={() => setActiveTab('policy')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'policy'
                ? 'bg-[#091a12] text-[#00ffcc] border border-[#14422b] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#00ffcc]" />
            <span>Política (Policy)</span>
          </button>

          <button
            id="tab-bridge"
            onClick={() => setActiveTab('bridge')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'bridge'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#FF4400]" />
            <span>Android &amp; Gemini</span>
          </button>

          <button
            id="tab-tetraplanar"
            onClick={() => setActiveTab('tetraplanar')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'tetraplanar'
                ? 'bg-[#081a21] text-cyan-300 border border-cyan-500/40 shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>Planos Tetra-Planar</span>
          </button>

          <button
            id="tab-pilot"
            onClick={() => setActiveTab('pilot')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'pilot'
                ? 'bg-[#091a12] text-[#00ffcc] border border-[#14422b] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Smartphone className="w-4 h-4 text-[#00ffcc]" />
            <span>Piloto OPPO A40</span>
          </button>

          <button
            id="tab-fourlayer"
            onClick={() => setActiveTab('fourlayer')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'fourlayer'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Layers className="w-4 h-4 text-[#ff8c00]" />
            <span>Demo 4 Capas</span>
          </button>

          <button
            id="tab-proposal"
            onClick={() => setActiveTab('proposal')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'proposal'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <FileText className="w-4 h-4 text-[#FF4400]" />
            <span>Propuesta NeuroBIN</span>
          </button>

          <button
            id="tab-adk"
            onClick={() => setActiveTab('adk')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'adk'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Package className="w-4 h-4 text-[#00ffcc]" />
            <span>Google ADK (pip install)</span>
          </button>

          <button
            id="tab-trinitarian"
            onClick={() => setActiveTab('trinitarian')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'trinitarian'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Shield className="w-4 h-4 text-[#38bdf8]" />
            <span>Nodo Trinitario (KUMI-AI)</span>
          </button>

          <button
            id="tab-console"
            onClick={() => setActiveTab('console')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'console'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Terminal className="w-4 h-4 text-[#FF4400]" />
            <span>Consola Gemini AI</span>
          </button>

          <button
            id="tab-audio"
            onClick={() => setActiveTab('audio')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'audio'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Radio className="w-4 h-4 text-[#00ffcc] animate-pulse" />
            <span>Audio PCM 97.050GHz</span>
          </button>

          <button
            id="tab-video8k"
            onClick={() => setActiveTab('video8k')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'video8k'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Tv className="w-4 h-4 text-[#FF4400]" />
            <span>Vídeo 8K Nativo</span>
          </button>

          <button
            id="tab-swift"
            onClick={() => setActiveTab('swift')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'swift'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <FileCode className="w-4 h-4 text-[#ff8c00]" />
            <span>Código Swift & Gist</span>
          </button>

          <button
            id="tab-logs"
            onClick={() => setActiveTab('logs')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs transition whitespace-nowrap ${
              activeTab === 'logs'
                ? 'bg-[#1c120c] text-[#FF4400] border border-[#4d2600] shadow-md'
                : 'text-[#888888] hover:text-[#e0e0e0] hover:bg-[#121212]'
            }`}
          >
            <Activity className="w-4 h-4 text-[#00ffcc]" />
            <span>Telemetría & Logs</span>
          </button>
        </div>

        {/* Tab 1: Console or All Panels Grid */}
        {activeTab === 'policy' ? (
          <div className="w-full">
            <PolicyPanel config={config} onAddLog={handleAddLog} />
          </div>
        ) : activeTab === 'bridge' ? (
          <div className="w-full space-y-6">
            <AndroidGeminiBridgePanel config={config} onAddLog={handleAddLog} />
            <SystemLogsPanel
              logs={logs}
              onRefreshLogs={fetchLogs}
              onClearLogs={() => setLogs([])}
            />
          </div>
        ) : activeTab === 'tetraplanar' ? (
          <div className="w-full space-y-6">
            <TetraPlanarPanel config={config} onAddLog={handleAddLog} />
            <PilotDevicePanel config={config} onAddLog={handleAddLog} />
          </div>
        ) : activeTab === 'pilot' ? (
          <div className="w-full">
            <PilotDevicePanel config={config} onAddLog={handleAddLog} />
          </div>
        ) : activeTab === 'fourlayer' ? (
          <div className="w-full">
            <FourLayerDemoPanel onAddLog={handleAddLog} />
          </div>
        ) : activeTab === 'proposal' ? (
          <div className="w-full">
            <NeuroBinProposalPanel onAddLog={handleAddLog} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Main Left Column (Console / Visualizer / ADK / Trinitarian) */}
            <div className="lg:col-span-7 space-y-6">
              {activeTab === 'adk' && (
                <AndroidAdkConsole
                  config={config}
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'trinitarian' && (
                <TrinitarianControlPanel
                  config={config}
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'console' && (
                <GenerativeConsole
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isChatLoading}
                  onSynthesizeText={handleSynthesizeText}
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'audio' && (
                <AudioWaveformVisualizer
                  frequencyPulse={config?.frequencyPulse || '97.050GHz'}
                  custodySeal={config?.custodySeal || 'AEA-LOCKED-512-CANTOR-V25'}
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'video8k' && (
                <Video8kMatrixInspector
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'swift' && (
                <SwiftCodeInspector
                  config={config}
                  onAddLog={handleAddLog}
                />
              )}

              {activeTab === 'logs' && (
                <SystemLogsPanel
                  logs={logs}
                  onRefreshLogs={fetchLogs}
                  onClearLogs={() => setLogs([])}
                />
              )}
            </div>

            {/* Right Column (Secondary Active View Panel) */}
            <div className="lg:col-span-5 space-y-6">
              {activeTab === 'trinitarian' ? (
                <AndroidAdkConsole
                  config={config}
                  onAddLog={handleAddLog}
                />
              ) : activeTab === 'adk' ? (
                <TrinitarianControlPanel
                  config={config}
                  onAddLog={handleAddLog}
                />
              ) : activeTab === 'console' ? (
                <AudioWaveformVisualizer
                  frequencyPulse={config?.frequencyPulse || '97.050GHz'}
                  custodySeal={config?.custodySeal || 'AEA-LOCKED-512-CANTOR-V25'}
                  onAddLog={handleAddLog}
                />
              ) : (
                <GenerativeConsole
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isChatLoading}
                  onSynthesizeText={handleSynthesizeText}
                  onAddLog={handleAddLog}
                />
              )}

              <SystemLogsPanel
                logs={logs}
                onRefreshLogs={fetchLogs}
                onClearLogs={() => setLogs([])}
              />
            </div>

          </div>
        )}

        {/* Swift Architecture Details Section */}
        {activeTab !== 'swift' && (
          <SwiftCodeInspector
            config={config}
            onAddLog={handleAddLog}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#080808] border-t border-[#1a1a1a] py-6 text-xs text-[#777777] mt-auto font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-bold text-[#cccccc]">
              © 2026 CONJUNTO DE CANTOR ARQUITECTURA SOBERANA | NEUROBIN ALEPH-Σ
            </p>
            <p>Licensed under the Apache License, Version 2.0. • Postulado: ∞ − n = Capacidad residual operativa perpetua</p>
          </div>

          <div className="text-center md:text-right space-y-1">
            <p>
              Operador: <strong className="text-[#e0e0e0]">José Francisco Cantoriano Leyva (CALF8712186T5)</strong>{' '}
              <a
                id="footer-orcid-url"
                className="underline text-[#ff8c00] hover:text-[#FF4400] transition inline-flex items-center align-middle"
                href="https://orcid.org/0009-0007-6963-1205"
                target="_blank"
                rel="me noopener noreferrer"
              >
                <img
                  src="https://orcid.org/sites/default/files/images/orcid_16x16.png"
                  className="w-3.5 h-3.5 ml-1 mr-1"
                  alt="ORCID iD icon"
                />
                0009-0007-6963-1205
              </a>
            </p>
            <p>
              Proyecto Firebase: <strong className="text-[#FF4400]">cantoriano-leyvajf</strong> • Org: <strong className="text-[#cccccc]">josefcorfc-org</strong> • Billing (Cuenta pagada): <strong className="text-[#00ffcc]">Sanqui · 01B478-004B16-40C51C</strong>
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}

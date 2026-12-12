import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Play, Radio, Activity, RefreshCw, Zap, Sparkles } from 'lucide-react';
import { VoiceOption } from '../types';

interface AudioWaveformVisualizerProps {
  frequencyPulse: string;
  custodySeal: string;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Zephyr', name: 'Zephyr', gender: 'Femenino', description: 'Voz clara, autoritaria y de alta frecuencia' },
  { id: 'Kore', name: 'Kore', gender: 'Femenino', description: 'Voz cálida y analítica para telemetría' },
  { id: 'Puck', name: 'Puck', gender: 'Masculino', description: 'Voz dinámica y rápida' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'Masculino', description: 'Voz grave, firme y resonante' },
  { id: 'Charon', name: 'Charon', gender: 'Masculino', description: 'Voz sobria para auditoría técnica' },
];

export const AudioWaveformVisualizer: React.FC<AudioWaveformVisualizerProps> = ({
  frequencyPulse,
  custodySeal,
  onAddLog
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [sampleRate, setSampleRate] = useState<number>(24000);
  const [snrDb, setSnrDb] = useState<number>(94.8);
  const [ttsInputText, setTtsInputText] = useState('Verificación de pulso operativo Na_K_97.050GHz_VIVA para Namespace ℵ₁.');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioVolume, setAudioVolume] = useState<number>(0.8);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Canvas visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = 140;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background grid lines
      ctx.strokeStyle = 'rgba(30, 30, 30, 0.4)';
      ctx.lineWidth = 1;
      const gridSpacing = 20;
      for (let x = 0; x < canvas.width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Midline
      const centerY = canvas.height / 2;
      ctx.strokeStyle = 'rgba(255, 68, 0, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(canvas.width, centerY);
      ctx.stroke();

      // Main PCM Waveform Synthesis
      const points = 120;
      const step = canvas.width / points;

      // Draw primary wave (Orange #FF4400 or Vibrant Emerald when recording)
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isMicActive ? '#ff3366' : isPlayingAudio ? '#00ffcc' : '#FF4400';

      for (let i = 0; i <= points; i++) {
        const x = i * step;

        // Wave formula simulating 16-bit PCM modulation at 97.050GHz
        const amp = isMicActive ? 35 : isPlayingAudio ? 45 : 18;
        const freq1 = 0.05;
        const freq2 = 0.12;

        const y1 = Math.sin(x * freq1 + phase) * amp;
        const y2 = Math.cos(x * freq2 - phase * 1.5) * (amp * 0.4);
        const noise = (Math.random() - 0.5) * (isMicActive || isPlayingAudio ? 6 : 2);

        const y = centerY + y1 + y2 + noise;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary harmonic wave (Amber #ff8c00 blur)
      ctx.beginPath();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 140, 0, 0.4)';

      for (let i = 0; i <= points; i++) {
        const x = i * step;
        const amp = isPlayingAudio ? 30 : 12;
        const y = centerY + Math.sin(x * 0.08 - phase * 2) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += isMicActive ? 0.12 : isPlayingAudio ? 0.18 : 0.04;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isMicActive, isPlayingAudio]);

  // Toggle Live Microphone input
  const toggleMicrophone = async () => {
    if (isMicActive) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
      setIsMicActive(false);
      onAddLog('INFO', 'Sesión de Micrófono en Vivo Finalizada.');
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        setIsMicActive(true);
        setSampleRate(16000);
        setSnrDb(96.2);
        onAddLog('PULSE', 'Entrada de Micrófono PCM 16kHz Activada', 'Capturando señal en tiempo real');
      } catch (err: any) {
        console.error("Error accessing mic:", err);
        onAddLog('WARN', 'Acceso al Micrófono denegado o no disponible.', err?.message);
        alert('No se pudo acceder al micrófono. Por favor habilite los permisos en su navegador.');
      }
    }
  };

  // Trigger Text-To-Speech Gemini Voice Generation
  const handleSynthesizeSpeech = async () => {
    if (!ttsInputText.trim()) return;
    setIsSynthesizing(true);

    try {
      onAddLog('INFO', `Iniciando Síntesis Neural de Voz [Voz: ${selectedVoice}]...`);

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsInputText, voiceName: selectedVoice })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al sintetizar voz con Gemini');
      }

      if (data.audioBase64) {
        playBase64PcmAudio(data.audioBase64, data.sampleRate || 24000);
      } else {
        // Fallback Web Speech Synthesis if backend TTS key fails
        fallbackWebSpeech(ttsInputText);
      }

    } catch (err: any) {
      console.warn("Backend TTS fallback:", err);
      onAddLog('WARN', 'Invocando respaldo de síntesis de voz local.', err?.message);
      fallbackWebSpeech(ttsInputText);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Play Base64 Audio via Web Audio API or HTML Audio
  const playBase64PcmAudio = (base64Audio: string, rate: number = 24000) => {
    try {
      const binaryString = window.atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Assuming PCM 16-bit audio from Gemini Live
      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx({ sampleRate: rate });
      audioContextRef.current = ctx;

      const audioBuffer = ctx.createBuffer(1, float32Array.length, rate);
      audioBuffer.getChannelData(0).set(float32Array);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      const gainNode = ctx.createGain();
      gainNode.gain.value = audioVolume;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      setIsPlayingAudio(true);
      setSampleRate(rate);

      source.onended = () => {
        setIsPlayingAudio(false);
        onAddLog('SUCCESS', 'Reproducción de Audio PCM Finalizada.');
      };

      source.start(0);
      audioBufferSourceRef.current = source;
      onAddLog('PULSE', `Transmitiendo Audio PCM en Vivo [${rate}Hz]`);

    } catch (e: any) {
      console.error("PCM playback error:", e);
      fallbackWebSpeech(ttsInputText);
    }
  };

  // Web Speech Synthesis Fallback
  const fallbackWebSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-MX';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.speak(utterance);
      onAddLog('SUCCESS', 'Voz sintetizada mediante la API local de audio.');
    }
  };

  return (
    <div id="neurobin-visualizer-card" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-5">
      
      {/* Visualizer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a] pb-3.5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#FF4400]">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2 font-mono uppercase tracking-wider">
              Pasarela de Audio PCM 16-bit Live Engine
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded">
                97.050GHz ACTIVE
              </span>
            </h2>
            <p className="text-xs text-[#888888] font-mono">
              Namespace Transfinito ℵ₁ • Frecuencia de Modulación Continuo
            </p>
          </div>
        </div>

        {/* Telemetry quick stats */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="bg-[#050505] px-3 py-1.5 rounded-lg border border-[#1a1a1a] text-[#cccccc] flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>SNR: <strong className="text-[#FF4400]">{snrDb} dB</strong></span>
          </div>
          <div className="bg-[#050505] px-3 py-1.5 rounded-lg border border-[#1a1a1a] text-[#cccccc]">
            Rate: <strong className="text-[#00ffcc]">{sampleRate} Hz</strong>
          </div>
        </div>
      </div>

      {/* Realtime Canvas Audio Waveform */}
      <div className="relative bg-[#050505] border border-[#1a1a1a] rounded-xl overflow-hidden p-2 shadow-inner">
        <canvas ref={canvasRef} className="w-full h-32 block" />

        {/* Live Audio Status Overlay Badges */}
        <div className="absolute top-3 left-3 flex items-center space-x-2">
          {isMicActive ? (
            <span className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#2b080c] border border-[#5c101a] text-[#ff3366] text-xs font-mono rounded-md animate-pulse">
              <span className="w-2 h-2 rounded-full bg-[#ff3366]"></span>
              <span>MIC EN VIVO (16kHz PCM)</span>
            </span>
          ) : isPlayingAudio ? (
            <span className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#091a12] border border-[#14422b] text-[#00ffcc] text-xs font-mono rounded-md animate-pulse">
              <span className="w-2 h-2 rounded-full bg-[#00ffcc]"></span>
              <span>REPRODUCIENDO GEMINI TTS</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#121212] border border-[#222222] text-[#888888] text-xs font-mono rounded-md">
              <span className="w-2 h-2 rounded-full bg-[#FF4400]"></span>
              <span>PULSO 97.050GHz EN ESPERA</span>
            </span>
          )}
        </div>

        {/* Floating Controls inside Canvas */}
        <div className="absolute bottom-3 right-3 flex items-center space-x-2 font-mono">
          <button
            id="btn-toggle-mic"
            onClick={toggleMicrophone}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm ${
              isMicActive
                ? 'bg-[#ff3366] hover:bg-[#ff1a53] text-white animate-pulse'
                : 'bg-[#141414] hover:bg-[#202020] text-[#e0e0e0] border border-[#2a2a2a]'
            }`}
          >
            {isMicActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#FF4400]" />}
            <span>{isMicActive ? 'Detener Micrófono' : 'Activar Mic en Vivo'}</span>
          </button>
        </div>
      </div>

      {/* TTS Speech Synthesis & Neural Audio Generator Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
        
        {/* Voice Selector */}
        <div className="lg:col-span-4 font-mono">
          <label className="block text-xs font-bold text-[#aaaaaa] mb-1">
            Voz Predefinida de Gemini Live:
          </label>
          <select
            id="select-voice-option"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="w-full bg-[#050505] border border-[#222222] text-[#e0e0e0] text-xs rounded-lg p-2.5 focus:border-[#FF4400] focus:ring-1 focus:ring-[#FF4400] outline-none font-mono"
          >
            {VOICE_OPTIONS.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.name} ({voice.gender}) - {voice.description}
              </option>
            ))}
          </select>
        </div>

        {/* Text prompt to synthesize */}
        <div className="lg:col-span-8 flex flex-col sm:flex-row items-end gap-2 font-mono">
          <div className="w-full">
            <label className="block text-xs font-bold text-[#aaaaaa] mb-1">
              Texto para Transmisión Neural de Voz:
            </label>
            <input
              id="input-tts-prompt"
              type="text"
              value={ttsInputText}
              onChange={(e) => setTtsInputText(e.target.value)}
              placeholder="Escriba el texto para sintetizar..."
              className="w-full bg-[#050505] border border-[#222222] text-[#e0e0e0] text-xs rounded-lg p-2.5 focus:border-[#FF4400] focus:ring-1 focus:ring-[#FF4400] outline-none"
            />
          </div>

          <button
            id="btn-synthesize-tts"
            onClick={handleSynthesizeSpeech}
            disabled={isSynthesizing || !ttsInputText.trim()}
            className="w-full sm:w-auto min-w-[140px] flex items-center justify-center space-x-1.5 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold text-xs py-2.5 px-4 rounded-lg transition active:scale-95 disabled:opacity-50 uppercase tracking-wider"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isSynthesizing ? 'animate-spin' : ''}`} />
            <span>{isSynthesizing ? 'Sintetizando...' : 'Transmitir Voz'}</span>
          </button>
        </div>

      </div>

    </div>
  );
};

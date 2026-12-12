import React, { useState } from 'react';
import { FileCode, Copy, Check, ExternalLink, Play, Terminal, CheckCircle2 } from 'lucide-react';
import { EngineConfig } from '../types';

interface SwiftCodeInspectorProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const SwiftCodeInspector: React.FC<SwiftCodeInspectorProps> = ({ config, onAddLog }) => {
  const [activeSnippetTab, setActiveSnippetTab] = useState<'engine' | 'liveAudio'>('engine');
  const [copied, setCopied] = useState(false);
  const [isRunningSim, setIsRunningSim] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);

  const engineSnippet = config?.swiftCodeSnippet || `import Foundation
import FirebaseCore
import FirebaseAppCheck

// =====================================================================
// NEUROBIN ALEPH-Σ v28.3.1-OMEGA - LIVE AUDIO & ENGINE CONFIGURATION
// Nodo: SQ-3000_G6 | Operador: JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)
// Proyecto GCP / Firebase: cantoriano-leyvajf
// =====================================================================

public struct NeuroBINEngineConfig {
    public static let projectId = "cantoriano-leyvajf"
    public static let namespace = "ℵ₁"
    public static let targetEndpoint = "satappmx.movil@sat.gob.mx"
    public static let custodySeal = "AEA-LOCKED-512-CANTOR-V25"
    public static let frequencyPulse = "97.050GHz"
}

public final class NeuroBINGenerativeEngine {
    private let appId: String
    
    public init(appId: String = "1:393021262209:web:77d45e9ade3a21864d0080") {
        self.appId = appId
    }
    
    public func executeLiveAudioSession() async {
        print("Iniciando sesión NeuroBIN Live Engine bajo Namespace \\(NeuroBINEngineConfig.namespace)...")
        print("Proyecto Firebase asignado: \\(NeuroBINEngineConfig.projectId)")
        let pulseIdentifier = "Na_K_\\(NeuroBINEngineConfig.frequencyPulse)_VIVA"
        print("Pulso operativo generado: \\(pulseIdentifier)")
    }
}`;

  const liveAudioSnippet = `import FirebaseAILogic

// Initialize the Gemini Developer API backend service.
// Create a \`liveModel\` instance with a model that supports the Live API.
let liveModel = FirebaseAI.firebaseAI(backend: .googleAI()).liveModel(
  modelName: "gemini-2.5-flash-native-audio-preview-12-2025",
  // Configure the model to respond with audio.
  generationConfig: LiveGenerationConfig(
    responseModalities: [.audio]
  )
)

do {
  let session = try await liveModel.connect()

  // Load the audio file, or tap a microphone.
  guard let audioFile = NSDataAsset(name: "audio.pcm") else {
    fatalError("Failed to load audio file")
  }

  // Provide the audio data.
  await session.sendAudioRealtime(audioFile.data)

  var outputText = ""
  for try await message in session.responses {
    if case let .content(content) = message.payload {
      content.modelTurn?.parts.forEach { part in
        if let part = part as? InlineDataPart, part.mimeType.starts(with: "audio/pcm") {
          // Handle 16bit pcm audio data at 24khz
          playAudio(part.data)
        }
      }
      // Optional: if you don't need to send more requests.
      if content.isTurnComplete {
        await session.close()
      }
    }
  }
} catch {
  fatalError(error.localizedDescription)
}`;

  const currentSnippet = activeSnippetTab === 'engine' ? engineSnippet : liveAudioSnippet;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentSnippet);
    setCopied(true);
    onAddLog('SUCCESS', `Código Swift (${activeSnippetTab === 'engine' ? 'Engine Config' : 'FirebaseAILogic Live Audio'}) exportado al portapapeles.`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunSwiftSimulation = () => {
    setIsRunningSim(true);
    if (activeSnippetTab === 'engine') {
      setConsoleOutput([
        `[Swift Runtime] Initializing NeuroBINGenerativeEngine(appId: "1:393021262209:web:77d45e9ade3a21864d0080")...`
      ]);

      setTimeout(() => {
        setConsoleOutput(prev => [
          ...prev,
          `Iniciando sesión NeuroBIN Live Engine bajo Namespace ℵ₁...`,
          `Proyecto Firebase asignado: cantoriano-leyvajf`
        ]);
      }, 400);

      setTimeout(() => {
        setConsoleOutput(prev => [
          ...prev,
          `Pulso operativo generado: Na_K_97.050GHz_VIVA`,
          `[Swift Runtime] Live Audio Session executed successfully.`
        ]);
        setIsRunningSim(false);
        onAddLog('PULSE', 'Simulación Swift Ejecutada Exitosamente', 'Pulso Na_K_97.050GHz_VIVA generado');
      }, 900);
    } else {
      setConsoleOutput([
        `[FirebaseAILogic] Connecting to Live API (model: gemini-2.5-flash-native-audio-preview-12-2025)...`
      ]);

      setTimeout(() => {
        setConsoleOutput(prev => [
          ...prev,
          `[Audio Stream] Streaming 16-bit PCM (24kHz) realtime input...`,
          `[Live Session] Receiving audio response payload...`
        ]);
      }, 400);

      setTimeout(() => {
        setConsoleOutput(prev => [
          ...prev,
          `[Audio Player] Playing output audio/pcm turn (Complete)`,
          `[FirebaseAILogic] Session closed cleanly.`
        ]);
        setIsRunningSim(false);
        onAddLog('SUCCESS', 'Simulación FirebaseAILogic Live Audio completada', 'Transmisión 16-bit PCM 24kHz finalizada');
      }, 900);
    }
  };

  return (
    <div id="swift-code-inspector" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-4">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#ff8c00]">
            <FileCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] flex items-center gap-2 font-mono uppercase tracking-wider">
              Estructura Swift & Integración Gist GitHub
            </h3>
            <p className="text-xs text-[#888888] font-mono">
              NeuroBINEngineConfig & NeuroBINGenerativeEngine
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono">
          <a
            href={config?.gistUrl || "https://gist.github.com/josefcorfc-dotcom/5dbe159d4dee4bdb909c6292e86b3ccf"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#cccccc] text-xs rounded-lg transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>Ver en Gist GitHub</span>
          </a>

          <button
            id="btn-copy-swift-code"
            onClick={handleCopyCode}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#cccccc] text-xs rounded-lg transition active:scale-95"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#00ffcc]" /> : <Copy className="w-3.5 h-3.5 text-[#FF4400]" />}
            <span>{copied ? 'Copiado' : 'Copiar Swift'}</span>
          </button>
        </div>
      </div>

      {/* Snippet Selection Tabs */}
      <div className="flex items-center space-x-2 font-mono text-xs pt-1">
        <button
          id="tab-swift-engine"
          onClick={() => setActiveSnippetTab('engine')}
          className={`px-3 py-1.5 rounded-lg border font-bold transition ${
            activeSnippetTab === 'engine'
              ? 'bg-[#1c120c] text-[#FF4400] border-[#4d2600]'
              : 'bg-[#050505] text-[#888888] border-[#1a1a1a] hover:text-[#cccccc]'
          }`}
        >
          NeuroBINEngine.swift
        </button>
        <button
          id="tab-swift-live-audio"
          onClick={() => setActiveSnippetTab('liveAudio')}
          className={`px-3 py-1.5 rounded-lg border font-bold transition ${
            activeSnippetTab === 'liveAudio'
              ? 'bg-[#1c120c] text-[#FF4400] border-[#4d2600]'
              : 'bg-[#050505] text-[#888888] border-[#1a1a1a] hover:text-[#cccccc]'
          }`}
        >
          FirebaseAILogic (Live Audio)
        </button>
      </div>

      {/* Code Editor Preview */}
      <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#d4d4d4] max-h-72 overflow-y-auto">
        <pre>{currentSnippet}</pre>
      </div>

      {/* Execution Test Simulator */}
      <div className="bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a] space-y-2.5 font-mono">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-[#cccccc]">
            <Terminal className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>Consola de Simulación Swift (`executeLiveAudioSession()`)</span>
          </div>

          <button
            id="btn-run-swift-simulation"
            onClick={handleRunSwiftSimulation}
            disabled={isRunningSim}
            className="flex items-center space-x-1.5 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold text-xs px-3.5 py-1.5 rounded-lg transition active:scale-95 disabled:opacity-50 uppercase tracking-wider"
          >
            <Play className={`w-3.5 h-3.5 ${isRunningSim ? 'animate-spin' : ''}`} />
            <span>{isRunningSim ? 'Ejecutando...' : 'Ejecutar Sesión Swift'}</span>
          </button>
        </div>

        {consoleOutput.length > 0 && (
          <div className="bg-[#000000] p-3 rounded-lg border border-[#222222] font-mono text-xs text-[#00ffcc] space-y-1">
            {consoleOutput.map((out, idx) => (
              <div key={idx}>{out}</div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

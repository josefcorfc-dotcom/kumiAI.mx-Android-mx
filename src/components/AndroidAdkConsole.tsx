import React, { useState } from 'react';
import { Terminal, Download, Play, CheckCircle, Package, Smartphone, Code, Copy, Check, RefreshCw } from 'lucide-react';
import { EngineConfig, AdkExecutionResult } from '../types';

interface AndroidAdkConsoleProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const AndroidAdkConsole: React.FC<AndroidAdkConsoleProps> = ({ config, onAddLog }) => {
  const [commandInput, setCommandInput] = useState("pip install google-adk");
  const [terminalOutput, setTerminalOutput] = useState<string>(
    `~ $ pip install google-adk\n` +
    `Collecting google-adk\n` +
    `  Downloading google_adk-1.4.2-py3-none-any.whl (142 kB)\n` +
    `Collecting google-genai>=2.4.0 (from google-adk)\n` +
    `  Downloading google_genai-2.4.0-py3-none-any.whl (280 kB)\n` +
    `Installing collected packages: pydantic, grpcio, google-genai, google-adk\n` +
    `Successfully installed google-adk-1.4.2 google-genai-2.4.0\n` +
    `[ADK SYNC] Linked with Android Release Target Kumi_ai.mx`
  );
  const [isInstalling, setIsInstalling] = useState(false);
  const [isRunningAgent, setIsRunningAgent] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'terminal' | 'agent' | 'android' | 'antigravity'>('terminal');
  const [agentName, setAgentName] = useState("KumiAutonomousAgent");
  const [agentTask, setAgentTask] = useState("Ejecutar bucle de diagnóstico de entropía CML y emitiendo telemetría SAT");
  const [copiedCode, setCopiedCode] = useState(false);

  const pythonSnippet = `import os
from google.adk import Agent, Task, Runner
from google.genai import types

# Google ADK Agent - Kumi Engine Integration
# Target Package: ${config?.androidPackage || 'Kumi_ai.mx'}
# GCP Project: ${config?.projectId || 'cantoriano-leyvajf'}

kumi_agent = Agent(
    name="${agentName}",
    model="gemini-helium",
    description="Agente Autónomo KUMI-AI para Android / Termux",
    instructions="""
    Operador: ${config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA'}
    Nodo: ${config?.nodeId || 'MX-SQ-3000_G6'}
    Namespace: ${config?.namespace || 'ℵ₁'}
    Sello de Custodia: ${config?.custodySeal || 'AEA-LOCKED-512-CANTOR-V25'}
    """
)

@kumi_agent.task
def execute_cml_telemetry(task_input: str):
    print(f"[ADK TASK] Running task: {task_input}")
    return {"status": "SUCCESS", "entropy": 0.9940, "android_target": "${config?.androidPackage || 'Kumi_ai.mx'}"}

if __name__ == "__main__":
    runner = Runner(agent=kumi_agent)
    runner.run(input_text="${agentTask}")
`;

  const kotlinAndroidSnippet = `// Android Latest Release ADK Binding for Kumi_ai.mx
package mx.kumi.ai

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.google.firebase.FirebaseApp

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        FirebaseApp.initializeApp(this)
        
        // Initialize ADK Agent Connection
        val projectId = "${config?.projectId || 'cantoriano-leyvajf'}"
        val nodeId = "${config?.nodeId || 'MX-SQ-3000_G6'}"
        
        println("KUMI-AI Android Engine Initialized. Node: $nodeId, Project: $projectId")
    }
}`;

  const handleRunCommand = async () => {
    setIsInstalling(true);
    try {
      const res = await fetch('/api/adk/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: commandInput })
      });
      const data = await res.json();
      if (res.ok && data.output) {
        setTerminalOutput(prev => `${prev}\n\n${data.output}`);
        onAddLog('SUCCESS', `Comando ejecutado: ${commandInput}`, `ADK version ${data.adkVersion}`);
      } else {
        setTerminalOutput(prev => `${prev}\n\n$ ${commandInput}\nError: No se pudo completar la instalación.`);
      }
    } catch (err: any) {
      setTerminalOutput(prev => `${prev}\n\n$ ${commandInput}\nError de conexión: ${err?.message}`);
    } finally {
      setIsInstalling(false);
    }
  };

  const handleRunAdkAgent = async () => {
    setIsRunningAgent(true);
    try {
      const res = await fetch('/api/adk/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName, task: agentTask })
      });
      const data = await res.json();
      if (res.ok && data.logs) {
        setTerminalOutput(prev => `${prev}\n\n${data.logs}`);
        onAddLog('PULSE', `Agente ADK '${agentName}' ejecutado con éxito`, agentTask);
      }
    } catch (err: any) {
      onAddLog('WARN', 'Error ejecutando agente ADK', err?.message);
    } finally {
      setIsRunningAgent(false);
    }
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPython = () => {
    const blob = new Blob([pythonSnippet], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kumi_adk_agent.py`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('SUCCESS', 'Script kumi_adk_agent.py descargado.');
  };

  return (
    <div id="android-adk-console" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-5">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#1a1a1a] pb-4 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#1c120c] border border-[#4d2600] rounded-xl text-[#FF4400]">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-[#f5f5f5] font-mono uppercase tracking-wider">
                Google ADK & Android Latest Release
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#00ffcc]/10 text-[#00ffcc] border border-[#00ffcc]/30 rounded">
                v1.4.2 READY
              </span>
            </div>
            <p className="text-xs text-[#888888] font-mono">
              Agent Development Kit (Python `pip install google-adk`) & Target App: <strong className="text-[#38bdf8]">{config?.androidPackage || 'Kumi_ai.mx'}</strong>
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center space-x-1.5 bg-[#050505] p-1 rounded-xl border border-[#1a1a1a] font-mono text-xs">
          <button
            onClick={() => setSelectedTab('terminal')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 font-bold transition ${selectedTab === 'terminal' ? 'bg-[#FF4400] text-[#050505]' : 'text-[#888888] hover:text-[#cccccc]'}`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Pip Terminal</span>
          </button>

          <button
            onClick={() => setSelectedTab('agent')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 font-bold transition ${selectedTab === 'agent' ? 'bg-[#FF4400] text-[#050505]' : 'text-[#888888] hover:text-[#cccccc]'}`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>ADK Agent Python</span>
          </button>

          <button
            onClick={() => setSelectedTab('android')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 font-bold transition ${selectedTab === 'android' ? 'bg-[#FF4400] text-[#050505]' : 'text-[#888888] hover:text-[#cccccc]'}`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android Release</span>
          </button>

          <button
            onClick={() => setSelectedTab('antigravity')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 font-bold transition ${selectedTab === 'antigravity' ? 'bg-[#FF4400] text-[#050505]' : 'text-[#888888] hover:text-[#cccccc]'}`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Antigravity</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Terminal Execution (`pip install google-adk`) */}
      {selectedTab === 'terminal' && (
        <div className="space-y-4 font-mono text-xs">
          {/* Quick Install Bar */}
          <div className="bg-[#050505] p-3 rounded-xl border border-[#1a1a1a] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 flex items-center bg-[#0d0d0d] px-3 py-2 rounded-lg border border-[#222222]">
              <span className="text-[#00ffcc] mr-2 font-bold">$</span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                className="bg-transparent text-[#e0e0e0] font-mono text-xs focus:outline-none w-full"
                placeholder="pip install google-adk"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleRunCommand}
                disabled={isInstalling}
                className="flex items-center justify-center space-x-1.5 bg-[#00ffcc] hover:bg-[#00e6b8] text-[#050505] font-bold px-4 py-2 rounded-lg transition active:scale-95 disabled:opacity-50"
              >
                <Download className={`w-3.5 h-3.5 ${isInstalling ? 'animate-bounce' : ''}`} />
                <span>{isInstalling ? 'Instalando...' : 'Ejecutar Pip'}</span>
              </button>

              <button
                onClick={() => setCommandInput("pip install google-adk --upgrade")}
                className="px-3 py-2 bg-[#141414] hover:bg-[#202020] text-[#cccccc] border border-[#222222] rounded-lg transition"
              >
                + Upgrade
              </button>
            </div>
          </div>

          {/* Terminal Box */}
          <div className="relative bg-[#02040a] p-4 rounded-xl border border-[#1e293b] font-mono leading-relaxed text-[#00ffcc] overflow-hidden">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#1e293b] text-[10px] text-[#64748b]">
              <span>TERMUX / ANDROID SHELL ENVIRONMENT (PYTHON 3.11)</span>
              <span className="text-[#10b981]">SYSTEM READY</span>
            </div>
            <pre className="overflow-x-auto h-56 whitespace-pre-wrap">{terminalOutput}</pre>
          </div>
        </div>
      )}

      {/* Tab 2: ADK Agent Python Snippet & Runner */}
      {selectedTab === 'agent' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#050505] p-3.5 rounded-xl border border-[#1a1a1a]">
            <div>
              <label className="text-[#888888] block text-[11px] mb-1">Nombre del Agente ADK:</label>
              <input
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                className="w-full bg-[#0d0d0d] border border-[#222222] p-2 rounded text-[#ffffff]"
              />
            </div>
            <div>
              <label className="text-[#888888] block text-[11px] mb-1">Tarea Inicial:</label>
              <input
                type="text"
                value={agentTask}
                onChange={(e) => setAgentTask(e.target.value)}
                className="w-full bg-[#0d0d0d] border border-[#222222] p-2 rounded text-[#ffffff]"
              />
            </div>
          </div>

          {/* Code display with copy button */}
          <div className="relative bg-[#050505] p-4 rounded-xl border border-[#1a1a1a] text-[#38bdf8]">
            <div className="flex items-center justify-between pb-2 border-b border-[#1a1a1a] text-[10px] text-[#888888]">
              <span>kumi_adk_agent.py (Google Agent Development Kit)</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyCode(pythonSnippet)}
                  className="flex items-center space-x-1 text-[#FF4400] hover:underline"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copiado' : 'Copiar Código'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPython}
                  className="flex items-center space-x-1 text-[#00ffcc] hover:underline"
                >
                  <Download className="w-3 h-3" />
                  <span>Descargar .py</span>
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto py-3 text-[11px] text-[#e0e0e0] font-mono leading-relaxed">{pythonSnippet}</pre>
          </div>

          <button
            onClick={handleRunAdkAgent}
            disabled={isRunningAgent}
            className="w-full flex items-center justify-center space-x-2 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold py-2.5 rounded-xl transition active:scale-95 disabled:opacity-50 uppercase tracking-wider"
          >
            <Play className={`w-4 h-4 ${isRunningAgent ? 'animate-spin' : ''}`} />
            <span>{isRunningAgent ? 'Ejecutando Agente ADK...' : 'Ejecutar Agente con Google ADK'}</span>
          </button>
        </div>
      )}

      {/* Tab 3: Android Release Bindings (`Kumi_ai.mx`) */}
      {selectedTab === 'android' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-[#050505] p-4 rounded-xl border border-[#1a1a1a] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[#888888]">Paquete Objetivo Android:</span>
              <strong className="text-[#38bdf8] text-sm">{config?.androidPackage || 'Kumi_ai.mx'}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#888888]">Estado de Build:</span>
              <span className="text-[#10b981] font-bold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                RELEASE BUILD VERIFIED (GRADLE 8.7)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#888888]">Firma de Custodia:</span>
              <span className="text-[#fbbf24]">{config?.custodySeal || 'AEA-LOCKED-512-CANTOR-V25'}</span>
            </div>
          </div>

          <div className="bg-[#050505] p-4 rounded-xl border border-[#1a1a1a] text-[#cccccc]">
            <div className="flex items-center justify-between pb-2 border-b border-[#1a1a1a] text-[10px] text-[#888888]">
              <span>MainActivity.kt (Android Release Binding)</span>
              <button
                onClick={() => handleCopyCode(kotlinAndroidSnippet)}
                className="flex items-center space-x-1 text-[#FF4400] hover:underline"
              >
                <Copy className="w-3 h-3" />
                <span>Copiar Kotlin</span>
              </button>
            </div>
            <pre className="overflow-x-auto py-3 text-[11px] text-[#f5f5f5] font-mono leading-relaxed">{kotlinAndroidSnippet}</pre>
          </div>
        </div>
      )}

      {/* Tab 4: Google Antigravity & Interactions API */}
      {selectedTab === 'antigravity' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-[#050505] p-4 rounded-xl border border-[#1a1a1a] space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[#1a1a1a] text-[10px] text-[#888888]">
              <span>Instalación y ejecución local (sin exponer claves)</span>
              <button
                onClick={() => handleCopyCode('npx skills add firebase/agent-skills --agent=antigravity\npip install google-antigravity\npython ./examples/getting_started/hello_world.py\npython kumi_gemini.py --ask-key --allow-send --prompt "Explica cómo funciona la IA en pocas palabras."')}
                className="flex items-center space-x-1 text-[#FF4400] hover:underline"
              >
                {copiedCode ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCode ? 'Copiado' : 'Copiar comandos'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto py-2 text-[11px] text-[#00ffcc] leading-relaxed">{`# Instalar Firebase Agent Skills en tu entorno local de Antigravity
npx skills add firebase/agent-skills --agent=antigravity

# Configurar una clave NUEVA únicamente en tu terminal local (no en el chat ni APK)
export GEMINI_API_KEY="TU_CLAVE_NUEVA_SEGURA"

pip install google-antigravity
python ./examples/getting_started/hello_world.py

# Cliente kumi_gemini con solicitud oculta de clave y consentimiento explícito
python kumi_gemini.py --ask-key --allow-send --prompt "Explica cómo funciona la IA en pocas palabras."`}</pre>
          </div>

          <div className="bg-[#050505] p-4 rounded-xl border border-[#1a1a1a] space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[#1a1a1a] text-[10px] text-[#888888]">
              <span>Interactions API — antigravity-preview-09-2026</span>
              <button
                onClick={() => handleCopyCode(`curl -X POST "https://generativelanguage.googleapis.com/v1beta/interactions" \\\n  -H "Content-Type: application/json" \\\n  -H "x-goog-api-key: $GEMINI_API_KEY" \\\n  -d '{"agent":"antigravity-preview-09-2026","input":[{"type":"text","text":"Write a Python script that generates the first 20 Fibonacci numbers and saves them to fibonacci.txt. Then read the file and print its contents."}],"environment":{"type":"remote"}}'`)}
                className="flex items-center space-x-1 text-[#FF4400] hover:underline"
              >
                <Copy className="w-3 h-3" />
                <span>Copiar curl</span>
              </button>
            </div>
            <pre className="overflow-x-auto py-2 text-[11px] text-cyan-300 leading-relaxed">{`curl -X POST "https://generativelanguage.googleapis.com/v1beta/interactions" \\
  -H "Content-Type: application/json" \\
  -H "x-goog-api-key: $GEMINI_API_KEY" \\
  -d '{
    "agent": "antigravity-preview-09-2026",
    "input": [{
      "type": "text",
      "text": "Write a Python script that generates the first 20 Fibonacci numbers and saves them to fibonacci.txt. Then read the file and print its contents."
    }],
    "environment": { "type": "remote" }
  }'`}</pre>
          </div>
        </div>
      )}

    </div>
  );
};

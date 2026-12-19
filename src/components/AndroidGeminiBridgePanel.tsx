import React, { useState } from 'react';
import {
  Smartphone,
  Sparkles,
  Send,
  Copy,
  Check,
  Download,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { EngineConfig } from '../types';

interface AndroidGeminiBridgePanelProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

interface AndroidDiagnostic {
  checkedAt: string;
  userAgent: string;
  platform: string;
  language: string;
  isAndroid: boolean;
  isChromeOrWebView: boolean;
  webCryptoAvailable: boolean;
  matchesTargetCode: boolean;
  hardwareConcurrency: number | string;
}

interface GeminiResponseState {
  model: string;
  timestamp: string;
  latencyMs: number;
  reply: string;
}

export const AndroidGeminiBridgePanel: React.FC<AndroidGeminiBridgePanelProps> = ({
  config,
  onAddLog,
}) => {
  const defaultPrompt =
    'Confirma en español, de forma concisa y técnica, la recepción del estado del proyecto NeuroBIN (nodo MX-SQ-3000_G6, piloto OPPO A40 CPH2669, NDK 21.3.6528147, ORCID 0009-0007-6963-1205) y enumera 3 pasos verificables para validar el APK Android con datos sintéticos.';

  const [prompt, setPrompt] = useState(defaultPrompt);
  const [isLoadingGemini, setIsLoadingGemini] = useState(false);
  const [geminiResponse, setGeminiResponse] = useState<GeminiResponseState | null>(null);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  const [androidDiag, setAndroidDiag] = useState<AndroidDiagnostic | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pilot = config?.pilotDevice || {
    brand: 'OPPO',
    model: 'A40',
    deviceCode: 'CPH2669',
    os: 'ColorOS 14',
    androidVersion: 14,
    androidApi: 34,
    softwareVersion: 'CPH2669_14.0.1.2401(EX01)',
    abiExpected: 'arm64-v8a',
    apkVariant: 'kumi-oppo-jni-prueba.apk',
    nativeEnabled: true,
    ndkVersion: '21.3.6528147',
  };

  const adbHandshakeCmd = [
    `adb shell getprop ro.product.model`,
    `adb shell getprop ro.build.version.release`,
    `adb shell getprop ro.product.cpu.abi`,
    `adb shell am broadcast -a mx.kumi.ai.VERIFY_NODE --es node "${config?.nodeId || 'MX-SQ-3000_G6'}" --es target "${pilot.deviceCode}"`,
  ].join('\n');

  const handleRequestGemini = async () => {
    setIsLoadingGemini(true);
    setGeminiError(null);
    setGeminiResponse(null);
    try {
      const res = await fetch('/api/verify-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Error HTTP ${res.status}`);
      }
      setGeminiResponse({
        model: data.model || 'gemini-helium',
        timestamp: data.timestamp || new Date().toISOString(),
        latencyMs: data.latencyMs || 0,
        reply: data.reply || 'Sin texto devuelto por el modelo.',
      });
      onAddLog(
        'SUCCESS',
        `Respuesta real de Google Gemini recibida (${data.model || 'gemini-helium'})`,
        `Latencia: ${data.latencyMs ?? 0} ms`
      );
    } catch (err: any) {
      const msg = err?.message || 'Error desconocido al conectar con Google Gemini.';
      setGeminiError(msg);
      onAddLog('WARN', 'Error al solicitar respuesta a Google Gemini', msg);
    } finally {
      setIsLoadingGemini(false);
    }
  };

  const handleRunAndroidDiagnostic = () => {
    const ua = navigator.userAgent || '';
    const diag: AndroidDiagnostic = {
      checkedAt: new Date().toISOString(),
      userAgent: ua,
      platform: navigator.platform || 'desconocida',
      language: navigator.language || 'es-MX',
      isAndroid: /Android/i.test(ua),
      isChromeOrWebView: /wv|Chrome|WebView/i.test(ua),
      webCryptoAvailable: Boolean(window.crypto && window.crypto.subtle),
      matchesTargetCode: ua.toUpperCase().includes(pilot.deviceCode.toUpperCase()),
      hardwareConcurrency: navigator.hardwareConcurrency || 'N/D',
    };
    setAndroidDiag(diag);
    onAddLog(
      'INFO',
      `Diagnóstico local Android / WebView ejecutado (${diag.isAndroid ? 'Android detectado' : 'Entorno de escritorio'})`,
      `Web Crypto: ${diag.webCryptoAvailable ? 'OK' : 'No disponible'}`
    );
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onAddLog('SUCCESS', `Texto copiado (${id}).`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      nodeId: config?.nodeId || 'MX-SQ-3000_G6',
      operator: config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)',
      pilotTarget: pilot,
      geminiRequest: {
        prompt,
        response: geminiResponse,
        error: geminiError,
      },
      androidDiagnostic: androidDiag,
      adbHandshakeCmd,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respuesta_android_gemini_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('PULSE', 'Reporte Android & Google Gemini exportado en JSON.');
  };

  return (
    <div id="android-gemini-bridge-panel" className="space-y-6 font-mono">
      {/* Header Banner */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#1c120c] border border-[#4d2600] rounded-xl text-[#FF4400]">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-[#f5f5f5] uppercase tracking-wider">
              Solicitud de Respuesta · Android &amp; Google Gemini
            </h2>
            <p className="text-xs text-[#888888]">
              Consulta real server-side a <strong className="text-cyan-300">gemini-helium</strong> y diagnóstico local del entorno Android ({pilot.brand} {pilot.model} / {pilot.deviceCode})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportJson}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] border border-[#2a2a2a] text-[#e0e0e0] text-xs font-bold transition self-start md:self-center"
        >
          <Download className="w-3.5 h-3.5 text-[#FF4400]" />
          <span>Exportar Respuestas JSON</span>
        </button>
      </div>

      {/* Two Columns: Google Gemini + Android */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Google Gemini Real Response */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF4400]" />
              <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
                Respuesta de Google Gemini
              </h3>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-[#081a21] text-cyan-300 border border-cyan-500/40 rounded">
              POST /api/verify-gemini
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <label htmlFor="gemini-verify-prompt" className="text-[#888888] block">
              Consulta estructurada enviada al servidor:
            </label>
            <textarea
              id="gemini-verify-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full bg-[#050505] border border-[#222222] rounded-xl p-3 text-[#e0e0e0] font-sans text-xs outline-none focus:border-[#FF4400]"
            />
          </div>

          <button
            id="btn-request-gemini"
            type="button"
            onClick={handleRequestGemini}
            disabled={isLoadingGemini || !prompt.trim()}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold text-xs uppercase tracking-wider transition active:scale-95 disabled:opacity-50"
          >
            {isLoadingGemini ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Consultando a Google Gemini...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Solicitar respuesta a Google Gemini</span>
              </>
            )}
          </button>

          {geminiError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#1a0d10] border border-[#4d1a24] text-rose-300 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div className="space-y-1">
                <div className="font-bold">No se recibió respuesta de Gemini</div>
                <div className="text-[11px]">{geminiError}</div>
                <div className="text-[10px] text-[#cccccc]">
                  Verifica tu clave en el panel <strong>Settings &gt; Secrets</strong> del proyecto.
                </div>
              </div>
            </div>
          )}

          {geminiResponse && (
            <div className="bg-[#050505] border border-[#14422b] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#00ffcc] border-b border-[#1a1a1a] pb-2">
                <span className="inline-flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Respuesta real recibida ({geminiResponse.model})</span>
                </span>
                <span className="text-[#888888]">
                  {geminiResponse.latencyMs} ms • {new Date(geminiResponse.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="whitespace-pre-wrap font-sans text-[#e0e0e0] leading-relaxed max-h-72 overflow-y-auto">
                {geminiResponse.reply}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCopy('gemini-reply', geminiResponse.reply)}
                  className="inline-flex items-center gap-1 text-[10px] text-[#ff8c00] hover:text-[#FF4400]"
                >
                  {copiedId === 'gemini-reply' ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'gemini-reply' ? 'Copiado' : 'Copiar respuesta'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Column 2: Android / WebView Local Response & Handshake */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#00ffcc]" />
              <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
                Respuesta / Diagnóstico Android
              </h3>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded">
              {pilot.deviceCode}
            </span>
          </div>

          <p className="text-xs text-[#999999] leading-relaxed">
            Desde el navegador no es posible enviar comandos ADB directamente al teléfono físico. Este panel ejecuta un diagnóstico real del entorno Android/WebView actual y prepara los comandos de verificación para tu dispositivo <strong className="text-[#e0e0e0]">{pilot.brand} {pilot.model}</strong>.
          </p>

          <button
            id="btn-run-android-diag"
            type="button"
            onClick={handleRunAndroidDiagnostic}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#00ffcc] hover:bg-[#00e6b8] text-[#050505] font-bold text-xs uppercase tracking-wider transition active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Solicitar diagnóstico local Android / WebView</span>
          </button>

          {androidDiag && (
            <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2 text-[11px]">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[#777777] block">Sistema detectado:</span>
                  <strong className={androidDiag.isAndroid ? 'text-[#00ffcc]' : 'text-[#ff8c00]'}>
                    {androidDiag.isAndroid ? 'Android' : 'No Android (Desktop/Web)'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#777777] block">Coincide con {pilot.deviceCode}:</span>
                  <strong className={androidDiag.matchesTargetCode ? 'text-[#00ffcc]' : 'text-[#888888]'}>
                    {androidDiag.matchesTargetCode ? 'Sí' : 'No detectado en UA'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#777777] block">Web Crypto API:</span>
                  <strong className={androidDiag.webCryptoAvailable ? 'text-[#00ffcc]' : 'text-rose-400'}>
                    {androidDiag.webCryptoAvailable ? 'Disponible' : 'No disponible'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#777777] block">Núcleos lógicos / Idioma:</span>
                  <strong className="text-[#e0e0e0]">
                    {androidDiag.hardwareConcurrency} / {androidDiag.language}
                  </strong>
                </div>
              </div>
              <div className="pt-2 border-t border-[#1a1a1a]">
                <span className="text-[#777777] block mb-0.5">User-Agent:</span>
                <code className="text-[10px] text-cyan-300 break-all">{androidDiag.userAgent}</code>
              </div>
            </div>
          )}

          {/* ADB Broadcast Handshake Snippet */}
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2 text-xs mt-auto">
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-2 text-[10px] text-[#888888]">
              <span>Comandos ADB para respuesta del dispositivo físico</span>
              <button
                type="button"
                onClick={() => handleCopy('adb-handshake', adbHandshakeCmd)}
                className="inline-flex items-center gap-1 text-[#ff8c00] hover:text-[#FF4400]"
              >
                {copiedId === 'adb-handshake' ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'adb-handshake' ? 'Copiado' : 'Copiar ADB'}</span>
              </button>
            </div>
            <pre className="text-[11px] text-emerald-300 whitespace-pre-wrap break-all leading-relaxed">
              {adbHandshakeCmd}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

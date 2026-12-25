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
  Info,
  Terminal,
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

  const [propModel, setPropModel] = useState('');
  const [propRelease, setPropRelease] = useState('');
  const [propSdk, setPropSdk] = useState('');
  const [propAbi, setPropAbi] = useState('');
  const [propAbiList, setPropAbiList] = useState('');
  const [propColorOs, setPropColorOs] = useState('');
  const [buildNdkVersion, setBuildNdkVersion] = useState('');
  const [rawLogcat, setRawLogcat] = useState('');

  const p = config?.pilotDevice;
  const pilot = {
    brand: p?.brand || 'OPPO',
    model: p?.model || 'A40',
    deviceCode: p?.deviceCode || 'CPH2669',
    os: p?.os || 'ColorOS 14',
    androidVersion: p?.androidVersion ?? 14,
    androidApi: p?.androidApi ?? 34,
    softwareVersion: p?.softwareVersion || 'CPH2669_14.0.1.2401(EX01)',
    abiExpected: p?.abiExpected || 'arm64-v8a',
    apkVariant: p?.apkVariant || 'kumi-oppo-jni-prueba.apk',
    nativeEnabled: p?.nativeEnabled ?? true,
    ndkVersion: p?.ndkVersion || '21.3.6528147',
  };

  const adbStep1Cmd = [
    `# 1. Propiedades crudas del sistema (sin reformateo)`,
    `adb shell getprop ro.product.model`,
    `adb shell getprop ro.build.version.release`,
    `adb shell getprop ro.build.version.sdk`,
    `adb shell getprop ro.product.cpu.abi`,
    `adb shell getprop ro.product.cpu.abilist`,
    `adb shell getprop | grep -iE "coloros|oplus"`,
  ].join('\n');

  const adbStep2Cmd = [
    `# 2. Disparo exacto y Logcat KumiVerifyNode sin editar`,
    `adb logcat -c`,
    `adb shell am broadcast -a mx.kumi.ai.VERIFY_NODE --es node "${config?.nodeId || 'MX-SQ-3000_G6'}" --es target "${pilot.deviceCode}"`,
    `adb logcat -d -v time -s KumiVerifyNode`,
  ].join('\n');

  const adbStep3Cmd = [
    `# 3. Auditoría independiente de arm64-v8a y NDK (build-time)`,
    `unzip -l ${pilot.apkVariant} | grep "lib/"`,
    `readelf -p .comment lib/<nombre>.so`,
    `adb logcat -d -v time | grep -iE "UnsatisfiedLinkError|dlopen failed"`,
  ].join('\n');

  const adbHandshakeCmd = [adbStep1Cmd, '', adbStep2Cmd, '', adbStep3Cmd].join('\n');

  type CheckStatus = 'exact' | 'semantic' | 'mixed' | 'mismatch' | 'missing';
  interface FieldEvaluation {
    key: string;
    layer: 'runtime' | 'build-time';
    expected: string;
    value: string;
    status: CheckStatus;
    note: string;
  }

  const evaluations: FieldEvaluation[] = (() => {
    const model = propModel.trim();
    const rel = propRelease.trim();
    const sdk = propSdk.trim();
    const abi = propAbi.trim();
    const abiList = propAbiList.trim();
    const colorOs = propColorOs.trim();
    const ndk = buildNdkVersion.trim();

    const evalModel = (): FieldEvaluation => {
      const expected = pilot.deviceCode;
      if (!model) return { key: 'ro.product.model', layer: 'runtime', expected, value: '', status: 'missing', note: 'Sin captura cruda.' };
      if (model.toUpperCase() === expected.toUpperCase()) {
        return { key: 'ro.product.model', layer: 'runtime', expected, value: model, status: 'exact', note: 'Coincidencia cruda exacta.' };
      }
      if (model.toUpperCase().includes(expected.toUpperCase())) {
        return { key: 'ro.product.model', layer: 'runtime', expected, value: model, status: 'semantic', note: 'Contiene el código esperado pero incluye texto/formato extra; getprop suele devolver solo CPH2669.' };
      }
      return { key: 'ro.product.model', layer: 'runtime', expected, value: model, status: 'mismatch', note: 'No coincide con el código de referencia.' };
    };

    const evalRelease = (): FieldEvaluation => {
      const expected = String(pilot.androidVersion);
      if (!rel) return { key: 'ro.build.version.release', layer: 'runtime', expected, value: '', status: 'missing', note: 'Sin captura cruda.' };
      if (rel === expected) {
        return { key: 'ro.build.version.release', layer: 'runtime', expected, value: rel, status: 'exact', note: 'Coincidencia cruda exacta.' };
      }
      if (new RegExp(`\\b${expected}\\b`).test(rel)) {
        return { key: 'ro.build.version.release', layer: 'runtime', expected, value: rel, status: 'semantic', note: 'Coincidencia semántica; getprop crudo devuelve únicamente "14", no "Android 14".' };
      }
      return { key: 'ro.build.version.release', layer: 'runtime', expected, value: rel, status: 'mismatch', note: 'Versión distinta a la esperada.' };
    };

    const evalSdk = (): FieldEvaluation => {
      const expected = String(pilot.androidApi);
      if (!sdk) return { key: 'ro.build.version.sdk', layer: 'runtime', expected, value: '', status: 'missing', note: 'Falta capturar el nivel de API (34).' };
      if (sdk === expected) {
        return { key: 'ro.build.version.sdk', layer: 'runtime', expected, value: sdk, status: 'exact', note: 'API 34 verificada en texto.' };
      }
      return { key: 'ro.build.version.sdk', layer: 'runtime', expected, value: sdk, status: 'mismatch', note: `Se esperaba ${expected}.` };
    };

    const evalAbi = (): FieldEvaluation => {
      const expected = pilot.abiExpected;
      if (!abi) return { key: 'ro.product.cpu.abi', layer: 'runtime', expected, value: '', status: 'missing', note: 'Sin captura cruda.' };
      if (/ndk|\d+\.\d+\.\d+/i.test(abi)) {
        return { key: 'ro.product.cpu.abi', layer: 'runtime', expected, value: abi, status: 'mixed', note: 'Mezcla de capas: ro.product.cpu.abi es runtime y nunca devuelve la versión del NDK (build-time).' };
      }
      if (abi === expected) {
        return { key: 'ro.product.cpu.abi', layer: 'runtime', expected, value: abi, status: 'exact', note: 'Coincidencia cruda exacta.' };
      }
      if (abi.includes(expected)) {
        return { key: 'ro.product.cpu.abi', layer: 'runtime', expected, value: abi, status: 'semantic', note: 'Contiene arm64-v8a con formato adicional.' };
      }
      return { key: 'ro.product.cpu.abi', layer: 'runtime', expected, value: abi, status: 'mismatch', note: `Se esperaba ${expected}.` };
    };

    const evalAbiList = (): FieldEvaluation => {
      const expected = pilot.abiExpected;
      if (!abiList) return { key: 'ro.product.cpu.abilist', layer: 'runtime', expected: `incluye ${expected}`, value: '', status: 'missing', note: 'Opcional pero recomendada para confirmar ABIs soportadas.' };
      if (abiList.split(/[,\s]+/).includes(expected)) {
        return { key: 'ro.product.cpu.abilist', layer: 'runtime', expected: `incluye ${expected}`, value: abiList, status: 'exact', note: 'Incluye arm64-v8a.' };
      }
      return { key: 'ro.product.cpu.abilist', layer: 'runtime', expected: `incluye ${expected}`, value: abiList, status: 'mismatch', note: 'No incluye arm64-v8a.' };
    };

    const evalColorOs = (): FieldEvaluation => {
      const expected = pilot.os;
      if (!colorOs) return { key: 'coloros / oplus', layer: 'runtime', expected, value: '', status: 'missing', note: 'Falta confirmar versión de ColorOS/Oplus (ej. ro.build.version.oplusrom).' };
      if (colorOs.includes('14') || colorOs.toUpperCase().includes('V14')) {
        return { key: 'coloros / oplus', layer: 'runtime', expected, value: colorOs, status: 'exact', note: 'Refleja rama ColorOS 14.' };
      }
      return { key: 'coloros / oplus', layer: 'runtime', expected, value: colorOs, status: 'mismatch', note: 'No confirma ColorOS 14.' };
    };

    const evalNdk = (): FieldEvaluation => {
      const expected = pilot.ndkVersion;
      if (!ndk) return { key: 'ndkVersion (build)', layer: 'build-time', expected, value: '', status: 'missing', note: 'Dato de compilación; auditar en build.gradle, local.properties o readelf.' };
      if (ndk === expected) {
        return { key: 'ndkVersion (build)', layer: 'build-time', expected, value: ndk, status: 'exact', note: 'Coincide con la revisión esperada (build-time).' };
      }
      return { key: 'ndkVersion (build)', layer: 'build-time', expected, value: ndk, status: 'mismatch', note: `Se esperaba ${expected}.` };
    };

    return [evalModel(), evalRelease(), evalSdk(), evalAbi(), evalAbiList(), evalColorOs(), evalNdk()];
  })();

  const handleParseLogcat = (text: string) => {
    setRawLogcat(text);
    const extract = (patterns: RegExp[]) => {
      for (const re of patterns) {
        const m = text.match(re);
        if (m?.[1]) return m[1].trim().replace(/^['"]|['"]$/g, '');
      }
      return null;
    };
    const modelVal = extract([
      /ro\.product\.model\s*[:=]\s*([^\r\n;]+)/i,
      /\[ro\.product\.model\]\s*:\s*\[([^\]]+)\]/i,
    ]);
    const relVal = extract([
      /ro\.build\.version\.release\s*[:=]\s*([^\r\n;]+)/i,
      /\[ro\.build\.version\.release\]\s*:\s*\[([^\]]+)\]/i,
    ]);
    const sdkVal = extract([
      /ro\.build\.version\.sdk\s*[:=]\s*([^\r\n;,]+)/i,
      /\[ro\.build\.version\.sdk\]\s*:\s*\[([^\]]+)\]/i,
    ]);
    const abiVal = extract([
      /ro\.product\.cpu\.abi\s*[:=]\s*([^\r\n;]+)/i,
      /\[ro\.product\.cpu\.abi\]\s*:\s*\[([^\]]+)\]/i,
    ]);
    const abiListVal = extract([
      /ro\.product\.cpu\.abilist\s*[:=]\s*([^\r\n;]+)/i,
      /\[ro\.product\.cpu\.abilist\]\s*:\s*\[([^\]]+)\]/i,
    ]);
    const colorOsVal = extract([
      /ro\.build\.version\.oplusrom\s*[:=]\s*([^\r\n;]+)/i,
      /\[ro\.build\.version\.oplusrom[^\]]*\]\s*:\s*\[([^\]]+)\]/i,
      /coloros\s*[:=]\s*([^\r\n;,]+)/i,
    ]);
    const ndkVal = extract([
      /(?:ndkVersion|Pkg\.Revision)\s*[:=]\s*([0-9.]+)/i,
    ]);
    if (modelVal) setPropModel(modelVal);
    if (relVal) setPropRelease(relVal);
    if (sdkVal) setPropSdk(sdkVal);
    if (abiVal) setPropAbi(abiVal);
    if (abiListVal) setPropAbiList(abiListVal);
    if (colorOsVal) setPropColorOs(colorOsVal);
    if (ndkVal) setBuildNdkVersion(ndkVal);
  };

  const handleVerifyCombined = async () => {
    const modelVal = propModel.trim() || '(no ingresado)';
    const relVal = propRelease.trim() || '(no ingresado)';
    const sdkVal = propSdk.trim() || '(no ingresado)';
    const abiVal = propAbi.trim() || '(no ingresado)';
    const abiListVal = propAbiList.trim() || '(no ingresado)';
    const colorOsVal = propColorOs.trim() || '(no ingresado)';
    const ndkVal = buildNdkVersion.trim() || '(no ingresado)';

    const combinedPrompt = [
      `VERIFICACIÓN REAL NODO ${config?.nodeId || 'MX-SQ-3000_G6'} + ANDROID (mx.kumi.ai.VERIFY_NODE / Logcat KumiVerifyNode):`,
      `Propiedades runtime reportadas:`,
      `- ro.product.model: ${modelVal}`,
      `- ro.build.version.release: ${relVal}`,
      `- ro.build.version.sdk: ${sdkVal}`,
      `- ro.product.cpu.abi: ${abiVal}`,
      `- ro.product.cpu.abilist: ${abiListVal}`,
      `- ColorOS / oplusrom: ${colorOsVal}`,
      `Metadato de compilación (build-time, separado de runtime):`,
      `- ndkVersion / Pkg.Revision: ${ndkVal}`,
      `Objetivo esperado: ${pilot.brand} ${pilot.model} (${pilot.deviceCode}), ${pilot.os}, Android ${pilot.androidVersion} (API ${pilot.androidApi}), ${pilot.abiExpected}, NDK ${pilot.ndkVersion}.`,
      `Analiza en español si cada valor coincide de forma cruda o semántica con el dispositivo piloto esperado (distinguiendo runtime de build-time) y enumera los siguientes 3 pasos técnicos verificables.`,
    ].join('\n');
    setPrompt(combinedPrompt);
    setIsLoadingGemini(true);
    setGeminiError(null);
    setGeminiResponse(null);
    try {
      const res = await fetch('/api/verify-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: combinedPrompt }),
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
        `VERIFICAR ${config?.nodeId || 'MX-SQ-3000_G6'} + GEMINI completado`,
        `model=${modelVal}, release=${relVal}, sdk=${sdkVal}, abi=${abiVal}, ndk=${ndkVal} (${data.latencyMs ?? 0} ms)`
      );
    } catch (err: any) {
      const msg = err?.message || 'Error desconocido al conectar con Google Gemini.';
      setGeminiError(msg);
      onAddLog('WARN', 'Fallo en VERIFICAR MX-SQ-3000_G6 + GEMINI', msg);
    } finally {
      setIsLoadingGemini(false);
    }
  };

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
      verifyNodeReceiver: {
        action: 'mx.kumi.ai.VERIFY_NODE',
        logcatTag: 'KumiVerifyNode',
        runtimeProps: {
          roProductModel: propModel.trim() || null,
          roBuildVersionRelease: propRelease.trim() || null,
          roBuildVersionSdk: propSdk.trim() || null,
          roProductCpuAbi: propAbi.trim() || null,
          roProductCpuAbilist: propAbiList.trim() || null,
          colorOsOrOplus: propColorOs.trim() || null,
        },
        buildTimeMetadata: {
          ndkVersion: buildNdkVersion.trim() || null,
        },
        evaluations,
      },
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

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3.5 space-y-3 text-[11px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[#00ffcc] font-bold">
                Receptor: mx.kumi.ai.VERIFY_NODE (Logcat: KumiVerifyNode)
              </div>
              <span className="text-[10px] text-[#888888]">
                Capas separadas: runtime vs build-time
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] text-cyan-300 font-bold uppercase tracking-wider">
                Propiedades crudas de ejecución (getprop)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={propModel}
                  onChange={(e) => setPropModel(e.target.value)}
                  placeholder="ro.product.model (ej. CPH2669)"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
                <input
                  type="text"
                  value={propRelease}
                  onChange={(e) => setPropRelease(e.target.value)}
                  placeholder="ro.build.version.release (ej. 14)"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
                <input
                  type="text"
                  value={propSdk}
                  onChange={(e) => setPropSdk(e.target.value)}
                  placeholder="ro.build.version.sdk (ej. 34)"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
                <input
                  type="text"
                  value={propAbi}
                  onChange={(e) => setPropAbi(e.target.value)}
                  placeholder="ro.product.cpu.abi (ej. arm64-v8a)"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
                <input
                  type="text"
                  value={propAbiList}
                  onChange={(e) => setPropAbiList(e.target.value)}
                  placeholder="ro.product.cpu.abilist (opcional)"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
                <input
                  type="text"
                  value={propColorOs}
                  onChange={(e) => setPropColorOs(e.target.value)}
                  placeholder="ColorOS / ro.build.version.oplusrom"
                  className="bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#00ffcc]"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#1a1a1a]">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#ff8c00] font-bold uppercase tracking-wider">
                  Metadato de compilación (build-time)
                </span>
                <span className="text-[#777777]">No se lee desde ro.product.cpu.abi</span>
              </div>
              <input
                type="text"
                value={buildNdkVersion}
                onChange={(e) => setBuildNdkVersion(e.target.value)}
                placeholder={`ndkVersion / Pkg.Revision (ej. ${pilot.ndkVersion})`}
                className="w-full bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#e0e0e0] outline-none focus:border-[#ff8c00]"
              />
            </div>

            <textarea
              value={rawLogcat}
              onChange={(e) => handleParseLogcat(e.target.value)}
              rows={2}
              placeholder="O pega aquí salida cruda de getprop / Logcat KumiVerifyNode para autocompletar..."
              className="w-full bg-[#0d0d0d] border border-[#222222] rounded-lg px-2.5 py-1.5 text-[#cccccc] outline-none focus:border-[#00ffcc]"
            />

            <button
              id="btn-verify-node-gemini"
              type="button"
              onClick={handleVerifyCombined}
              disabled={isLoadingGemini}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold text-[11px] uppercase tracking-wider transition active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>VERIFICAR {config?.nodeId || 'MX-SQ-3000_G6'} + GEMINI</span>
            </button>
          </div>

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

          {/* ADB Broadcast Handshake & 3-Step Verification Snippet */}
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2 text-xs mt-auto">
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-2 text-[10px] text-[#888888]">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#00ffcc]" />
                <span>3 pasos verificables (ADB · Logcat · NDK)</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopy('adb-handshake', adbHandshakeCmd)}
                className="inline-flex items-center gap-1 text-[#ff8c00] hover:text-[#FF4400]"
              >
                {copiedId === 'adb-handshake' ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'adb-handshake' ? 'Copiado' : 'Copiar comandos'}</span>
              </button>
            </div>
            <pre className="text-[11px] text-emerald-300 whitespace-pre-wrap break-all leading-relaxed max-h-56 overflow-y-auto">
              {adbHandshakeCmd}
            </pre>
          </div>
        </div>
      </div>

      {/* Live Comparison Matrix: Reported vs Pilot Reference */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1f1f1f] pb-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
              Matriz de Coincidencia: Reportado vs. Referencia ({pilot.deviceCode})
            </h3>
          </div>
          <span className="text-[10px] text-[#888888]">
            Validación léxica local del texto ingresado (no valida el equipo físico)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1f1f1f] text-[10px] text-[#888888] uppercase">
                <th className="py-2 pr-3">Propiedad</th>
                <th className="py-2 px-3">Capa</th>
                <th className="py-2 px-3">Esperado</th>
                <th className="py-2 px-3">Ingresado</th>
                <th className="py-2 px-3">Evaluación</th>
                <th className="py-2 pl-3">Observación técnica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717] text-[11px]">
              {evaluations.map((ev) => {
                const badge =
                  ev.status === 'exact'
                    ? { label: 'Exacta', cls: 'bg-[#091a12] text-[#00ffcc] border-[#14422b]' }
                    : ev.status === 'semantic'
                    ? { label: 'Semántica / formato', cls: 'bg-[#1f1608] text-amber-300 border-amber-500/40' }
                    : ev.status === 'mixed'
                    ? { label: 'Mezcla de capas', cls: 'bg-[#1a0d10] text-rose-300 border-[#4d1a24]' }
                    : ev.status === 'mismatch'
                    ? { label: 'No coincide', cls: 'bg-[#1a0d10] text-rose-300 border-[#4d1a24]' }
                    : { label: 'Pendiente', cls: 'bg-[#121212] text-[#888888] border-[#262626]' };
                return (
                  <tr key={ev.key}>
                    <td className="py-2.5 pr-3 font-bold text-[#e0e0e0] whitespace-nowrap">{ev.key}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={ev.layer === 'runtime' ? 'text-cyan-300' : 'text-[#ff8c00]'}>
                        {ev.layer}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#cccccc] whitespace-nowrap">{ev.expected}</td>
                    <td className="py-2.5 px-3 text-[#f5f5f5] break-all max-w-[180px]">
                      {ev.value || <span className="text-[#555555]">—</span>}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-2.5 pl-3 text-[#999999] font-sans leading-snug">{ev.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

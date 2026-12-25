import React, { useState } from 'react';
import {
  Smartphone,
  ShieldCheck,
  Download,
  Copy,
  Check,
  FileCheck2,
  Wifi,
  HardDrive,
  Scale,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { EngineConfig, PilotDeviceInfo, VerificationItem } from '../types';

interface PilotDevicePanelProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const DEFAULT_PILOT: PilotDeviceInfo = {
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

export const PilotDevicePanel: React.FC<PilotDevicePanelProps> = ({ config, onAddLog }) => {
  const pilot = config?.pilotDevice || DEFAULT_PILOT;
  const custody = config?.networkCustody || {
    ssid: 'Wi-fi 08:aa:55:ee:c6:13',
    primaryDns: '1.1.1.1 (Cloudflare)',
    secondaryDns: '8.8.8.8 (Google)',
    gcsBucket: 'gs://kumi-ghost-alef-g6-000155',
    license: 'Apache License 2.0',
    postulate: '∞ - n = Capacidad residual operativa perpetua',
    billingAccount: '01B478-004B16-40C51C',
    billingAccountName: 'Sanqui',
    billingTier: 'Cuenta pagada',
    organization: 'josefcorfc-org',
    orcid: 'https://orcid.org/0009-0007-6963-1205',
  };

  const verificationReport: VerificationItem[] = config?.verificationReport || [
    { check: 'Pruebas del cliente y consola', result: '19 de 19 aprobadas', scope: 'HTTP simulado; ninguna solicitud autenticada a Google', status: 'ok' },
    { check: 'Comprobaciones de interacción de componentes', result: '90 aprobadas', scope: 'SDK simulado; incluye exportación del programa Gemini y regresiones', status: 'ok' },
    { check: '--check del programa entregado', result: 'Correcto', scope: 'Modelo configurado: gemini-4-hydrogen; no comprueba acceso a la cuenta', status: 'ok' },
    { check: '--demo del programa entregado', result: 'Correcto', scope: 'Demostración local; consulta no enviada', status: 'ok' },
    { check: 'Integridad de los archivos entregados', result: 'Aprobada (19 pruebas)', scope: 'Programa y guía coinciden con las huellas del manifiesto', status: 'ok' },
    { check: 'Respuesta auténtica de Gemini', result: 'Pendiente', scope: 'No se ha ejecutado una consulta con una clave nueva', status: 'pending' },
    { check: 'Chat Gemini dentro del APK', result: 'No implementado en revisión externa', scope: 'El programa kumi_gemini.py sigue siendo externo', status: 'info' },
  ];

  const protocols = [
    { id: 'PV-01', label: 'Identidad del nodo MX-SQ-3000_G6 y ORCID' },
    { id: 'PV-02', label: 'Integridad SHA-256 local de artefactos' },
    { id: 'PV-03', label: 'Controles kumi_gemini (32 KB, bloqueo de claves)' },
    { id: 'PV-04', label: 'Modelo de saturación y pruebas en OPPO A40 (CPH2669)' },
    { id: 'PV-05', label: 'Revisión independiente antes de piloto externo' },
  ];

  const [shaResult, setShaResult] = useState<{
    fileName: string;
    sizeBytes: number;
    hash: string;
    isPackage?: boolean;
    arm64Libs?: string[];
    otherAbis?: string[];
  } | null>(null);
  const [shaError, setShaError] = useState<string | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [workflowOption, setWorkflowOption] = useState<'A' | 'B'>('A');

  // Lightweight ZIP Central Directory reader (no external deps) to inspect .apk/.aab native libs
  const inspectApkOrAab = (buffer: ArrayBuffer): { arm64Libs: string[]; otherAbis: string[] } => {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    // Search backward for End of Central Directory signature 0x06054b50
    const minPos = Math.max(0, bytes.length - 65557);
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= minPos; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) return { arm64Libs: [], otherAbis: [] };

    const cdSize = view.getUint32(eocdOffset + 12, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder('utf-8');
    const arm64Libs: string[] = [];
    const abiSet = new Set<string>();

    let ptr = cdOffset;
    const end = Math.min(bytes.length, cdOffset + cdSize);
    while (ptr + 46 <= end) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const nameStart = ptr + 46;
      const nameEnd = nameStart + nameLen;
      if (nameEnd > bytes.length) break;
      const entryName = decoder.decode(bytes.subarray(nameStart, nameEnd));
      const match = entryName.match(/^(?:base\/)?lib\/([^/]+)\/(.+\.so)$/i);
      if (match) {
        const abi = match[1];
        if (abi === 'arm64-v8a') {
          arm64Libs.push(entryName);
        } else {
          abiSet.add(abi);
        }
      }
      ptr = nameEnd + extraLen + commentLen;
    }
    return { arm64Libs: arm64Libs.sort(), otherAbis: Array.from(abiSet).sort() };
  };

  const workflowOptionAYaml = `# Paso "Verificar APK y firma de pruebas":
# printf 'APK_PATH=%s\\n' "entrega/$NAME" >> "$GITHUB_ENV"

      - name: Ofrecer APK para descargar
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          path: \${{ env.APK_PATH }}
          archive: false
          if-no-files-found: error
          retention-days: 7`;

  const workflowOptionBYaml = `      - name: Ofrecer APK para descargar
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: kumi-oppo-prueba
          path: |
            entrega/kumi-oppo-*-prueba.apk
            .github/workflows/compilar-kumi.yml
            preparar-kumi-android.py
          if-no-files-found: error
          retention-days: 7`;

  const activeWorkflowYaml = workflowOption === 'A' ? workflowOptionAYaml : workflowOptionBYaml;

  const handleDownloadWorkflowPatch = () => {
    const blob = new Blob([activeWorkflowYaml + '\n'], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compilar-kumi-opcion-${workflowOption}.yml`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('SUCCESS', `Parche YAML compilar-kumi.yml (Opción ${workflowOption}) descargado.`);
  };

  const adbCommands = {
    gradle: `android {\n  ndkVersion "${pilot.ndkVersion}"\n}`,
    install: `adb install -r ${pilot.apkVariant}`,
    checkAbi: `adb shell getprop ro.product.cpu.abi`,
    checkDevice: `adb shell getprop ro.product.model && adb shell getprop ro.build.version.release`,
  };

  const ndkVerifyScript = `# 1) Comprobar versión NDK en build.gradle / local.properties / source.properties
grep -n "ndkVersion" app/build.gradle* || true
grep -n "ndk.dir" local.properties || true
grep -n "Pkg.Revision" "$ANDROID_NDK_HOME/source.properties" 2>/dev/null || grep -n "Pkg.Revision" "<NDK_DIR>/source.properties"
# Esperado: Pkg.Revision = ${pilot.ndkVersion}

# 2) Validar librerías .so bajo lib/arm64-v8a/ en APK o AAB
unzip -l ${pilot.apkVariant} | grep -E '(base/)?lib/arm64-v8a/.*\\.so$'

# 3) Comprobar carga sin errores en Logcat durante prueba en OPPO A40 (${pilot.deviceCode})
adb logcat -c
adb shell am start -n mx.kumi.ai/.MainActivity
adb logcat | grep -iE 'nativeloader|dlopen|UnsatisfiedLinkError|KumiVerifyNode'`;

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(label);
    onAddLog('SUCCESS', `Comando copiado al portapapeles (${label}).`);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleFileHash = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setShaError(null);
    setIsHashing(true);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await window.crypto.subtle.digest('SHA-256', buffer);
      const hashHex = Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      const isPackage = /\.(apk|aab|zip)$/i.test(file.name);
      const pkgInfo = isPackage ? inspectApkOrAab(buffer) : undefined;
      setShaResult({
        fileName: file.name,
        sizeBytes: file.size,
        hash: hashHex,
        isPackage,
        arm64Libs: pkgInfo?.arm64Libs,
        otherAbis: pkgInfo?.otherAbis,
      });
      onAddLog(
        'SUCCESS',
        `Huella SHA-256 calculada localmente para ${file.name}`,
        isPackage
          ? `${hashHex} | lib/arm64-v8a/*.so: ${pkgInfo?.arm64Libs.length ?? 0}`
          : hashHex
      );
    } catch (err: any) {
      setShaError(err?.message || 'No se pudo calcular la huella SHA-256 en este navegador.');
    } finally {
      setIsHashing(false);
    }
  };

  const buildSummaryObject = () => ({
    generatedAt: new Date().toISOString(),
    projectId: config?.projectId || 'cantoriano-leyvajf',
    nodeId: config?.nodeId || 'MX-SQ-3000_G6',
    operator: config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)',
    orcid: custody.orcid,
    pilotDevice: pilot,
    networkCustody: custody,
    verificationTimestamp: config?.verificationTimestamp || '2026-12-17T13:12:00Z',
    verificationReport,
    protocols,
    verifiedLocalFile: shaResult || undefined,
    notes: 'Resumen generado localmente. La aplicación web no descarga ni instala APKs remotos.',
  });

  const handleExportJson = () => {
    const data = buildSummaryObject();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sumario_piloto_${pilot.deviceCode}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('PULSE', `Sumario JSON exportado para ${pilot.brand} ${pilot.model} (${pilot.deviceCode}).`);
  };

  const handleExportMarkdown = () => {
    const md = `# Sumario · ${pilot.brand} ${pilot.model} (${pilot.deviceCode})

- **Generado:** ${new Date().toISOString()}
- **Operador:** ${config?.operator || 'José Francisco Cantoriano Leyva (CALF8712186T5)'}
- **ORCID:** ${custody.orcid}
- **Proyecto GCP / Firebase:** ${config?.projectId || 'cantoriano-leyvajf'}
- **Organización:** ${custody.organization || 'josefcorfc-org'}
- **Billing ID:** ${custody.billingAccountName || 'Sanqui'} · ${custody.billingAccount} (${custody.billingTier || 'Cuenta pagada'})

## Especificación del Dispositivo Piloto
- **Marca / Modelo:** ${pilot.brand} ${pilot.model} (${pilot.deviceCode})
- **Sistema Operativo:** ${pilot.os} (Android ${pilot.androidVersion}, API ${pilot.androidApi})
- **Versión de Software:** ${pilot.softwareVersion}
- **ABI Esperada:** ${pilot.abiExpected}
- **Variante APK:** ${pilot.apkVariant}
- **Nativo Habilitado:** ${pilot.nativeEnabled ? 'Sí' : 'No'}
- **NDK Version:** ${pilot.ndkVersion}

## Parámetros de Red y Custodia
- **SSID:** ${custody.ssid}
- **DNS Primario:** ${custody.primaryDns}
- **DNS Secundario:** ${custody.secondaryDns}
- **GCS Bucket:** ${custody.gcsBucket}
- **Licencia:** ${custody.license}
- **Postulado:** ${custody.postulate}

## Comandos de Compilación e Instalación ADB
\`\`\`kotlin
${adbCommands.gradle}
\`\`\`

\`\`\`bash
${adbCommands.checkDevice}
${adbCommands.checkAbi}
${adbCommands.install}
\`\`\`
${
  shaResult
    ? `\n## Huella SHA-256 Local Verificada\n- **Archivo:** ${shaResult.fileName} (${shaResult.sizeBytes} bytes)\n- **SHA-256:** \`${shaResult.hash}\`\n`
    : ''
}
`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sumario_piloto_${pilot.deviceCode}_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('PULSE', `Sumario Markdown exportado para ${pilot.brand} ${pilot.model} (${pilot.deviceCode}).`);
  };

  return (
    <div id="pilot-device-panel" className="space-y-6 font-mono">
      {/* Header Card */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1f1f1f] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#091a12] border border-[#14422b] rounded-xl text-[#00ffcc]">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#f5f5f5] uppercase tracking-wider flex flex-wrap items-center gap-2">
                <span>Sumario · {pilot.brand} {pilot.model} ({pilot.deviceCode})</span>
                <span className="px-2 py-0.5 text-[10px] bg-[#1c120c] text-[#ff8c00] border border-[#4d2600] rounded">
                  NDK {pilot.ndkVersion}
                </span>
              </h2>
              <p className="text-xs text-[#888888]">
                {pilot.os} • Android {pilot.androidVersion} (API {pilot.androidApi}) • {pilot.abiExpected}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] text-xs font-bold transition active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] border border-[#2a2a2a] text-[#e0e0e0] text-xs font-bold transition active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-[#00ffcc]" />
              <span>Exportar Markdown</span>
            </button>
          </div>
        </div>

        {/* Pilot Specs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
            <div className="text-[#777777]">Dispositivo</div>
            <div className="text-[#f5f5f5] font-bold mt-0.5">{pilot.brand} {pilot.model}</div>
            <div className="text-[#ff8c00] text-[11px]">{pilot.deviceCode}</div>
          </div>
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
            <div className="text-[#777777]">Software</div>
            <div className="text-[#f5f5f5] font-bold mt-0.5">{pilot.os}</div>
            <div className="text-[#888888] text-[10px] truncate" title={pilot.softwareVersion}>
              {pilot.softwareVersion}
            </div>
          </div>
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
            <div className="text-[#777777]">Variante APK</div>
            <div className="text-[#00ffcc] font-bold mt-0.5 truncate" title={pilot.apkVariant}>
              {pilot.apkVariant}
            </div>
            <div className="text-[#888888] text-[11px]">ABI: {pilot.abiExpected}</div>
          </div>
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3">
            <div className="text-[#777777]">Soporte Nativo</div>
            <div className="text-emerald-400 font-bold mt-0.5">
              {pilot.nativeEnabled ? 'Habilitado (JNI)' : 'Deshabilitado'}
            </div>
            <div className="text-[#888888] text-[11px]">NDK: {pilot.ndkVersion}</div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#141414] border border-[#2a2a2a] text-[11px] text-[#b0b0b0]">
          <AlertCircle className="w-4 h-4 text-[#ff8c00] shrink-0 mt-0.5" />
          <span>
            Por seguridad, esta consola no descarga ni instala APKs remotos ni solicita permisos de instalación. Verifica localmente cualquier archivo APK con SHA-256 y utiliza ADB o la exportación oficial desde tu entorno de compilación.
          </span>
        </div>

        {/* SHA-256 Local File Verifier */}
        <div className="bg-[#050505] border border-[#1f1f1f] rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#f5f5f5]">
              <FileCheck2 className="w-4 h-4 text-[#00ffcc]" />
              <span>Verificador Local de Huella SHA-256 (sin subir archivos)</span>
            </div>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#091a12] hover:bg-[#0d281c] border border-[#14422b] text-[#00ffcc] text-xs font-bold transition">
              <span>{isHashing ? 'Calculando...' : 'Seleccionar APK / Archivo'}</span>
              <input type="file" onChange={handleFileHash} className="hidden" />
            </label>
          </div>

          {shaError && <p className="text-xs text-rose-400">{shaError}</p>}

          {shaResult ? (
            <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-lg p-3 text-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#e0e0e0] font-bold">{shaResult.fileName}</span>
                <span className="text-[#888888]">{shaResult.sizeBytes.toLocaleString()} bytes</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-[11px] text-[#00ffcc] break-all flex-1">{shaResult.hash}</code>
                <button
                  type="button"
                  onClick={() => handleCopy('SHA-256', shaResult.hash)}
                  className="shrink-0 p-1.5 rounded bg-[#141414] hover:bg-[#222222] text-[#cccccc]"
                  title="Copiar hash"
                >
                  {copiedCmd === 'SHA-256' ? <Check className="w-3.5 h-3.5 text-[#00ffcc]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {shaResult.isPackage && (
                <div className="pt-2 border-t border-[#1f1f1f] space-y-1.5 text-[11px]">
                  {shaResult.arm64Libs && shaResult.arm64Libs.length > 0 ? (
                    <>
                      <div className="text-[#00ffcc] font-bold">
                        OK: {shaResult.arm64Libs.length} librería(s) .so encontradas en lib/arm64-v8a/
                      </div>
                      <ul className="space-y-0.5 text-cyan-300 text-[10px] max-h-28 overflow-y-auto">
                        {shaResult.arm64Libs.map(lib => (
                          <li key={lib}>• {lib}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <div className="text-amber-400 font-bold">
                      ADVERTENCIA: No se detectaron librerías .so bajo lib/arm64-v8a/ en este paquete.
                    </div>
                  )}
                  {shaResult.otherAbis && shaResult.otherAbis.length > 0 && (
                    <div className="text-[#888888] text-[10px]">
                      Otras ABIs presentes: {shaResult.otherAbis.join(', ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-[#777777]">
              Selecciona un archivo .apk / .aab local para calcular su SHA-256 e inspeccionar librerías <code className="text-cyan-300">lib/arm64-v8a/*.so</code> sin subirlo.
            </p>
          )}
        </div>

        {/* NDK 21.3.6528147 & Logcat Verification Script */}
        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a1a1a] pb-2">
            <span className="text-[11px] text-[#00ffcc] font-bold">
              Validación en Máquina de Compilación (Pkg.Revision = {pilot.ndkVersion} &amp; lib/arm64-v8a/)
            </span>
            <button
              type="button"
              onClick={() => handleCopy('NDK + Logcat', ndkVerifyScript)}
              className="inline-flex items-center gap-1 text-[10px] text-[#ff8c00] hover:text-[#FF4400]"
            >
              {copiedCmd === 'NDK + Logcat' ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCmd === 'NDK + Logcat' ? 'Copiado' : 'Copiar verificación'}</span>
            </button>
          </div>
          <pre className="text-[11px] text-emerald-300 whitespace-pre-wrap break-all leading-relaxed">
            {ndkVerifyScript}
          </pre>
        </div>

        {/* Gradle & ADB Commands */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            { key: 'Gradle NDK', title: 'app/build.gradle.kts', code: adbCommands.gradle },
            { key: 'ADB Install', title: 'Instalación ADB', code: adbCommands.install },
            { key: 'ADB ABI', title: 'Verificar ABI', code: adbCommands.checkAbi },
            { key: 'ADB Model', title: 'Verificar Dispositivo', code: adbCommands.checkDevice },
          ].map(item => (
            <div key={item.key} className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#888888] font-bold">{item.title}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(item.key, item.code)}
                  className="flex items-center gap-1 text-[10px] text-[#ff8c00] hover:text-[#FF4400]"
                >
                  {copiedCmd === item.key ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCmd === item.key ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <pre className="text-[11px] text-cyan-300 whitespace-pre-wrap break-all">{item.code}</pre>
            </div>
          ))}
        </div>
      </div>

      {/* Parámetros de Red & Custodia */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#1f1f1f] pb-3">
          <div className="p-2 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#ff8c00]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
              Parámetros de Red &amp; Custodia
            </h3>
            <p className="text-xs text-[#888888]">
              Metadatos declarados del nodo sellado y almacenamiento GCS
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777] flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-sky-400" />
              <span>SSID</span>
            </div>
            <div className="text-[#f5f5f5] font-bold">{custody.ssid}</div>
          </div>

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777]">DNS Primario / Secundario</div>
            <div className="text-[#e0e0e0] font-bold">{custody.primaryDns}</div>
            <div className="text-[#888888] text-[11px]">{custody.secondaryDns}</div>
          </div>

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777] flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-[#ff8c00]" />
              <span>GCS Bucket</span>
            </div>
            <div className="text-[#ff8c00] font-bold break-all">{custody.gcsBucket}</div>
          </div>

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777] flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-[#00ffcc]" />
              <span>Licencia</span>
            </div>
            <div className="text-[#00ffcc] font-bold">{custody.license}</div>
          </div>

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777]">Proyecto GCP / Billing / Org</div>
            <div className="text-[#f5f5f5] font-bold">{config?.projectId || 'cantoriano-leyvajf'}</div>
            <div className="text-[#00ffcc] text-[11px] font-bold">
              {custody.billingAccountName || 'Sanqui'} · {custody.billingAccount}
            </div>
            <div className="text-[#888888] text-[11px]">
              {custody.billingTier || 'Cuenta pagada'} • Org: {custody.organization || 'josefcorfc-org'}
            </div>
          </div>

          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 space-y-1">
            <div className="text-[#777777]">Postulado</div>
            <div className="text-cyan-300 font-bold leading-snug">{custody.postulate}</div>
          </div>
        </div>
      </div>

      {/* Resultados actualizados · Kumi / Gemini & PV-01–PV-05 */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1f1f1f] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
              Resultados actualizados · Kumi / Gemini
            </h3>
            <p className="text-xs text-[#888888]">
              Comprobación iniciada: 17 de diciembre de 2026, 13:12 UTC • Protocolos PV-01 a PV-05
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded self-start sm:self-center">
            19/19 HTTP sim. • 90 SDK sim.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1f1f1f] text-[#888888]">
                <th className="py-2 pr-3 font-bold">Comprobación</th>
                <th className="py-2 pr-3 font-bold">Resultado</th>
                <th className="py-2 font-bold">Alcance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1a]">
              {verificationReport.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#141414]/60">
                  <td className="py-2.5 pr-3 text-[#e0e0e0]">{item.check}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.status === 'ok'
                          ? 'bg-[#091a12] text-[#00ffcc] border border-[#14422b]'
                          : item.status === 'pending'
                          ? 'bg-[#1c120c] text-[#ff8c00] border border-[#4d2600]'
                          : 'bg-[#141414] text-[#aaaaaa] border border-[#2a2a2a]'
                      }`}
                    >
                      {item.status === 'ok' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {item.result}
                    </span>
                  </td>
                  <td className="py-2.5 text-[#888888]">{item.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2">
          {protocols.map(p => (
            <div key={p.id} className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-[11px]">
              <div className="text-[#FF4400] font-bold">{p.id}</div>
              <div className="text-[#aaaaaa] mt-0.5 leading-snug">{p.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Corrección de compilar-kumi.yml (GitHub Actions) */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#1f1f1f] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] uppercase tracking-wider">
              Corrección de Workflow · compilar-kumi.yml
            </h3>
            <p className="text-xs text-[#888888]">
              Corrige <code className="text-rose-300">if-no-files-found: error</code> y el booleano <code className="text-amber-300">archive</code> en <code className="text-cyan-300">actions/upload-artifact@v7.0.2</code>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWorkflowOption('A')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                workflowOption === 'A'
                  ? 'bg-[#FF4400] text-[#050505] border-[#FF4400]'
                  : 'bg-[#050505] text-[#aaaaaa] border-[#222222] hover:text-[#e0e0e0]'
              }`}
            >
              Opción A (APK directo)
            </button>
            <button
              type="button"
              onClick={() => setWorkflowOption('B')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                workflowOption === 'B'
                  ? 'bg-[#FF4400] text-[#050505] border-[#FF4400]'
                  : 'bg-[#050505] text-[#aaaaaa] border-[#222222] hover:text-[#e0e0e0]'
              }`}
            >
              Opción B (ZIP + scripts)
            </button>
          </div>
        </div>

        <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[10px] text-[#888888] border-b border-[#1a1a1a] pb-2">
            <span>
              {workflowOption === 'A'
                ? 'APK sin comprimir (archive: false + $GITHUB_ENV APK_PATH)'
                : 'Paquete ZIP con APK, compilar-kumi.yml y preparar-kumi-android.py'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleCopy(`YAML Opción ${workflowOption}`, activeWorkflowYaml)}
                className="inline-flex items-center gap-1 text-[#ff8c00] hover:text-[#FF4400]"
              >
                {copiedCmd === `YAML Opción ${workflowOption}` ? <Check className="w-3 h-3 text-[#00ffcc]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd === `YAML Opción ${workflowOption}` ? 'Copiado' : 'Copiar YAML'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadWorkflowPatch}
                className="inline-flex items-center gap-1 text-[#00ffcc] hover:text-[#52ffe0]"
              >
                <Download className="w-3 h-3" />
                <span>Descargar .yml</span>
              </button>
            </div>
          </div>
          <pre className="text-[11px] text-cyan-300 whitespace-pre overflow-x-auto leading-relaxed py-1">
            {activeWorkflowYaml}
          </pre>
        </div>

        <p className="text-[11px] text-[#888888] leading-relaxed">
          Sugerencia adicional: agrega <code className="text-[#00ffcc]">cache: gradle</code> en el segundo paso <code className="text-[#e0e0e0]">setup-java</code> (JDK 17) para evitar descargar dependencias de Gradle en cada ejecución y actualiza el hash de <code className="text-[#e0e0e0]">sha256sum --check --strict</code> si modificas <code className="text-[#e0e0e0]">preparar-kumi-android.py</code>.
        </p>
      </div>
    </div>
  );
};

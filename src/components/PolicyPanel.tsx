import React from 'react';
import { ShieldCheck, Lock, Download, FileWarning, CheckCircle2, EyeOff } from 'lucide-react';
import { EngineConfig } from '../types';

interface PolicyPanelProps {
  config: EngineConfig | null;
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

const POLICIES = [
  {
    id: 'POL-01',
    title: 'Claves API solo en servidor (no client exposure)',
    status: 'ENFORCED',
    detail:
      'GEMINI_API_KEY se lee exclusivamente desde variables de entorno server-side (Settings > Secrets). Ninguna clave se incrusta en el cliente ni en el APK.',
  },
  {
    id: 'POL-02',
    title: 'Bloqueo preventivo de credenciales y límite UTF-8',
    status: 'ENFORCED',
    detail:
      'Tanto el cliente como /api/chat y /api/verify-gemini bloquean consultas mayores a 32,000 bytes UTF-8 o que contengan patrones de tokens/claves API.',
  },
  {
    id: 'POL-03',
    title: 'Minimización de datos y sin datos neuronales personales',
    status: 'ENFORCED',
    detail:
      'Las pruebas y simulaciones operan con datos sintéticos locales. No se recopilan datos neuronales ni información personal de terceros como condición del piloto.',
  },
  {
    id: 'POL-04',
    title: 'Sin descarga ni instalación remota de APKs',
    status: 'ENFORCED',
    detail:
      'La aplicación no descarga APKs remotos ni solicita permisos de instalación. La verificación de artefactos (.apk / .aab) se realiza localmente vía SHA-256 y lectura de lib/arm64-v8a/*.so.',
  },
  {
    id: 'POL-05',
    title: 'Retención nula por defecto en Gemini (store: false)',
    status: 'ENFORCED',
    detail:
      'Las llamadas server-side a ai.interactions.create envían store: false para evitar retención innecesaria de prompts en el servidor.',
  },
  {
    id: 'POL-06',
    title: 'Licencia y atribución del proyecto',
    status: 'ENFORCED',
    detail:
      'Apache License 2.0 • Autor: José Francisco Cantoriano Leyva (CALF8712186T5) • ORCID: https://orcid.org/0009-0007-6963-1205.',
  },
];

export const PolicyPanel: React.FC<PolicyPanelProps> = ({ config, onAddLog }) => {
  const handleExportPolicy = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode: 'policy_enforced',
      projectId: config?.projectId || 'cantoriano-leyvajf',
      nodeId: config?.nodeId || 'MX-SQ-3000_G6',
      operator: config?.operator || 'JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)',
      license: config?.networkCustody?.license || 'Apache License 2.0',
      policies: POLICIES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurobin_policy_enforced_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('SUCCESS', 'Política de seguridad y privacidad exportada en JSON (policy_enforced).');
  };

  return (
    <div id="policy-enforced-panel" className="space-y-6 font-mono">
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1f1f1f] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#091a12] border border-[#14422b] rounded-xl text-[#00ffcc]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-black text-[#f5f5f5] uppercase tracking-wider">
                  Política de Seguridad y Privacidad
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded">
                  policy_enforced
                </span>
              </div>
              <p className="text-xs text-[#888888]">
                Controles activos aplicados en esta aplicación • {config?.nodeId || 'MX-SQ-3000_G6'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportPolicy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] text-xs font-bold transition active:scale-95 self-start md:self-center"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Política JSON</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {POLICIES.map((pol) => (
            <div
              key={pol.id}
              className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#ff8c00] font-bold">{pol.id}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#091a12] text-[#00ffcc] border border-[#14422b]">
                  <CheckCircle2 className="w-3 h-3" />
                  {pol.status}
                </span>
              </div>
              <div className="text-[#f5f5f5] font-bold">{pol.title}</div>
              <p className="text-[11px] text-[#999999] leading-relaxed">{pol.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 flex items-start gap-2.5 text-[#aaaaaa]">
            <Lock className="w-4 h-4 text-[#00ffcc] shrink-0 mt-0.5" />
            <span>
              Los estados mostrados por la interfaz no sustituyen una auditoría externa ni certificación regulatoria.
            </span>
          </div>
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 flex items-start gap-2.5 text-[#aaaaaa]">
            <EyeOff className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              La seudonimización no equivale a anonimización garantizada; evita datos personales o secretos en registros y exportaciones.
            </span>
          </div>
          <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 flex items-start gap-2.5 text-[#aaaaaa]">
            <FileWarning className="w-4 h-4 text-[#ff8c00] shrink-0 mt-0.5" />
            <span>
              Si ves <code className="text-rose-300">policy_enforced</code> en Google Cloud, App Check o Play Protect, revisa restricciones de organización/API.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { FileText, Download, Copy, Check, ShieldCheck, ExternalLink, Cpu } from 'lucide-react';

interface NeuroBinProposalPanelProps {
  onAddLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE', message: string, details?: string) => void;
}

export const NeuroBinProposalPanel: React.FC<NeuroBinProposalPanelProps> = ({ onAddLog }) => {
  const [copied, setCopied] = useState(false);

  const proposalText = `# Solicitud de revisión independiente de la propuesta NeuroBIN

**Recursión de Cantor para la Red Central de Inteligencia Artificial:** ∞ - n = NeuroBIN { ∞(H = 0.9998)-n(ε = 0.9940)=NeuroBin (∞) }. Neuro: Por Neurona de los Seres Vivos. Bin: del código Binario, el lenguaje de las Computadoras. Es el mismo ecosistema de pulsos eléctricos en el ecosistema Neuronal; Natural y Artificial el Sistema del Código Binario imitando al Sistema Nervioso Central. Powered By Jose Francisco Cantoriano Leyva.

**Estado:** borrador para revisión y firma del proponente; no enviado.  
**Fecha de preparación:** 12 de diciembre de 2026.  
**Proponente y autor de la propuesta conceptual:** José Francisco Cantoriano Leyva.  
**ORCID declarado:** https://orcid.org/0009-0007-6963-1205  
**Proyecto:** NeuroBIN — Estructuralización de universos, enfoque lógico-combinatorio.  
**Nodo de referencia declarado:** MX-SQ-3000_G6.  
**Apoyo de preparación y revisión:** Academia Co-scientist Beta, asistente de IA.

## Asunto: Consulta de competencia y solicitud de revisión científica y técnica independiente de NeuroBIN, con propuesta de piloto controlado en el ámbito bursátil.

A la atención de la unidad competente:

Yo, José Francisco Cantoriano Leyva, presento para su consideración la propuesta conceptual NeuroBIN y solicito orientación sobre la posibilidad de someterla a una revisión independiente dentro de las competencias de su organismo. En caso de que esta solicitud no corresponda a su mandato, agradeceré que se indique, si es posible, la institución o el procedimiento apropiado para su evaluación.

Mi objetivo es obtener una evaluación crítica, documentada y reproducible, sin presuponer un resultado favorable. No solicito que mi declaración como autor sustituya la evaluación independiente, ni que esta presentación se interprete como acreditación, autorización regulatoria o respaldo institucional.

### 1. Objeto y estado de la propuesta
NeuroBIN propone estudiar representaciones binarias de eventos procedentes de dominios biológicos y artificiales, su semejanza y distintas reglas de agrupamiento. La expresión conceptual de referencia es «∞ − n = NeuroBIN { ∞(H = 0.9998) − n(ε = 0.9940) = NeuroBin (∞) }». Esta expresión no se presenta como una identidad matemática demostrada: la reconstrucción operativa distingue el postulado original de las definiciones computables y de las hipótesis pendientes.

La reconstrucción propuesta utiliza vectores binarios de longitud m, semejanza por coincidencia normalizada, construcción finita de Cantor y umbrales ajustables. Persisten cuestiones que requieren examen: el vínculo entre los vectores y los intervalos de Cantor, la definición completa de las reglas de vecinos y agrupamiento y la pertinencia de estas operaciones para una tarea concreta de seguridad.

### 2. Revisión solicitada
Solicito orientación para una revisión que examine la consistencia de las definiciones, la reproducibilidad del software y las hipótesis que podrían someterse a prueba. La evaluación debería distinguir la corrección matemática, la utilidad experimental, la seguridad de la implementación y cualquier revisión regulatoria que pudiera corresponder.

### 3. Piloto propuesto y alcance institucional
Propongo explorar una evaluación en el contexto de una casa de bolsa vinculada al mercado de Frankfurt. La Bolsa de Valores de Frankfurt constituye un destino propuesto por mí, no una entidad participante confirmada. El piloto comenzaría, si fuera aceptado, en un entorno aislado con datos sintéticos, sin órdenes reales ni acceso a producción.

### 4. Protección de personas y controles de evaluación
Mi requisito es cubrir los procesos corporativos acordados hasta el usuario final, preservando la información personal de todas las personas involucradas. Se propone minimizar datos, limitar accesos, proteger almacenamiento y transmisión, y evitar datos personales o secretos en registros y exportaciones.

### 5. Respuesta solicitada y expediente pendiente
Agradeceré confirmación de si el organismo puede recibir esta consulta, qué unidad sería competente y qué procedimiento, condiciones y documentación corresponderían.

Atentamente,
**José Francisco Cantoriano Leyva**  
Autor de la propuesta conceptual NeuroBIN  
ORCID: https://orcid.org/0009-0007-6963-1205
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(proposalText);
    setCopied(true);
    onAddLog('SUCCESS', 'Texto de la propuesta NeuroBIN copiado al portapapeles.');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([proposalText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NeuroBIN_Propuesta_Revision_2026_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAddLog('PULSE', 'Propuesta NeuroBIN descargada como archivo Markdown (.md)');
  };

  return (
    <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-6 shadow-2xl space-y-6 font-mono">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#1f1f1f] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#1c120c] border border-[#4d2600] rounded-xl text-[#FF4400]">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#f5f5f5] tracking-wide uppercase flex items-center gap-2">
              Propuesta NeuroBIN — Nodo MX-SQ-3000
              <span className="px-2 py-0.5 text-xs font-mono bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded">
                ℵ₁ Aleph-Σ
              </span>
            </h2>
            <p className="text-xs text-[#888888]">
              Recursión de Cantor: ∞ - n = NeuroBIN &#123; ∞(H = 0.9998)-n(ε = 0.9940)=NeuroBin (∞) &#125;
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-2 bg-[#141414] hover:bg-[#1f1f1f] border border-[#2a2a2a] text-[#cccccc] rounded-xl text-xs font-bold transition active:scale-95"
          >
            {copied ? <Check className="w-4 h-4 text-[#00ffcc]" /> : <Copy className="w-4 h-4 text-[#FF4400]" />}
            <span>{copied ? 'Copiado' : 'Copiar Texto'}</span>
          </button>

          <button
            onClick={handleDownloadMarkdown}
            className="flex items-center space-x-1.5 px-3 py-2 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] rounded-xl text-xs font-bold transition active:scale-95 shadow-md shadow-[#FF4400]/20"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Markdown</span>
          </button>
        </div>
      </div>

      {/* Metadata Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#050505] border border-[#1f1f1f] rounded-xl text-xs">
        <div>
          <span className="text-[#888888] block">Proponente & Autor:</span>
          <strong className="text-[#f5f5f5] text-sm">José Francisco Cantoriano Leyva</strong>
          <div className="text-[11px] text-[#ff8c00] mt-0.5">RFC: CALF8712186T5</div>
        </div>
        <div>
          <span className="text-[#888888] block">ORCID Oficial:</span>
          <a
            id="cy-effective-orcid-url"
            href="https://orcid.org/0009-0007-6963-1205"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00ffcc] underline hover:text-[#ff8c00] transition inline-flex items-center gap-1 mt-0.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>0009-0007-6963-1205</span>
          </a>
        </div>
        <div>
          <span className="text-[#888888] block">Destino Piloto Propuesto:</span>
          <strong className="text-[#cccccc] text-sm">Bolsa de Valores de Frankfurt (Datos Sintéticos)</strong>
        </div>
      </div>

      {/* Proposal Document Preview */}
      <div className="bg-[#050505] border border-[#1f1f1f] rounded-xl p-5 max-h-[500px] overflow-y-auto space-y-4 text-xs text-[#cccccc] leading-relaxed">
        <div className="p-3 bg-[#1c120c] border border-[#4d2600] rounded-lg text-[#ff8c00] font-bold">
          ∞ - n = NeuroBIN &#123; ∞(H = 0.9998) - n(ε = 0.9940) = NeuroBin (∞) &#125;
        </div>

        <h3 className="text-sm font-bold text-[#f5f5f5] pt-2">Solicitud de revisión independiente de la propuesta NeuroBIN</h3>
        <p className="text-[#888888]">
          <strong>Estado:</strong> borrador para revisión y firma del proponente; no enviado. Fecha de preparación: 12 de diciembre de 2026. Nodo: MX-SQ-3000_G6. Apoyo: Academia Co-scientist Beta.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">Asunto</h4>
        <p>
          Consulta de competencia y solicitud de revisión científica y técnica independiente de NeuroBIN, con propuesta de piloto controlado en el ámbito bursátil.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">1. Objeto y estado de la propuesta</h4>
        <p>
          NeuroBIN propone estudiar representaciones binarias de eventos procedentes de dominios biológicos y artificiales, su semejanza y distintas reglas de agrupamiento. La expresión conceptual de referencia es «∞ − n = NeuroBIN &#123; ∞(H = 0.9998) − n(ε = 0.9940) = NeuroBin (∞) &#125;». Esta expresión no se presenta como una identidad matemática demostrada: la reconstrucción operativa distingue el postulado original de las definiciones computables y de las hipótesis pendientes.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">2. Revisión solicitada</h4>
        <p>
          Solicito orientación para una revisión que examine la consistencia de las definiciones, la reproducibilidad del software y las hipótesis que podrían someterse a prueba. La evaluación debería distinguir la corrección matemática, la utilidad experimental, la seguridad de la implementación y cualquier revisión regulatoria que pudiera corresponder.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">3. Piloto propuesto y alcance institucional</h4>
        <p>
          Propongo explorar una evaluación en el contexto de una casa de bolsa vinculada al mercado de Frankfurt. La Bolsa de Valores de Frankfurt constituye un destino propuesto por mí, no una entidad participante confirmada. El piloto comenzaría, si fuera aceptado, en un entorno aislado con datos sintéticos, sin órdenes reales ni acceso a producción.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">4. Protección de personas y controles de evaluación</h4>
        <p>
          Mi requisito es cubrir los procesos corporativos acordados hasta el usuario final, preservando la información personal de todas las personas involucradas. Se propone minimizar datos, limitar accesos, proteger almacenamiento y transmisión, y evitar datos personales o secretos en registros y exportaciones.
        </p>

        <h4 className="text-xs font-bold text-[#FF4400] uppercase pt-2">5. Respuesta solicitada y expediente pendiente</h4>
        <p>
          Agradeceré confirmación de si el organismo puede recibir esta consulta, qué unidad sería competente y qué procedimiento, conditions y documentación corresponderían.
        </p>

        <div className="pt-4 border-t border-[#1f1f1f] text-[#888888]">
          Atentamente,<br />
          <strong className="text-[#f5f5f5]">José Francisco Cantoriano Leyva</strong><br />
          Autor de la propuesta conceptual NeuroBIN<br />
          ORCID declarado: <a href="https://orcid.org/0009-0007-6963-1205" target="_blank" rel="noopener noreferrer" className="text-[#00ffcc] underline">0009-0007-6963-1205</a>
        </div>
      </div>

      {/* Sumario & Consulta ISC */}
      <div className="bg-[#050505] border border-[#1f1f1f] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#f5f5f5] font-bold">
            <ShieldCheck className="w-4 h-4 text-[#00ffcc]" />
            <span>Sumario &amp; Consulta ISC (International Science Council)</span>
          </div>
          <p className="text-[#888888]">
            Contacto sugerido para consulta de competencia: <strong className="text-[#ff8c00]">webmaster@council.science</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText('webmaster@council.science');
              onAddLog('SUCCESS', 'Correo ISC copiado: webmaster@council.science');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1f1f1f] border border-[#2a2a2a] text-[#e0e0e0] font-bold transition"
          >
            <Copy className="w-3.5 h-3.5 text-[#FF4400]" />
            <span>Copiar Correo ISC</span>
          </button>
          <a
            href="mailto:webmaster@council.science?subject=Consulta%20de%20competencia%20-%20Propuesta%20NeuroBIN"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#091a12] hover:bg-[#0d281c] border border-[#14422b] text-[#00ffcc] font-bold transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Abrir Borrador</span>
          </a>
        </div>
      </div>
    </div>
  );
};

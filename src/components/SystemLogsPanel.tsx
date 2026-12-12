import React, { useState } from 'react';
import { Activity, Download, RefreshCw, Trash2, Filter, AlertTriangle, CheckCircle2, Zap, Info, Search, FileText } from 'lucide-react';
import { SystemLog } from '../types';

interface SystemLogsPanelProps {
  logs: SystemLog[];
  onRefreshLogs: () => void;
  onClearLogs: () => void;
}

export const SystemLogsPanel: React.FC<SystemLogsPanelProps> = ({ logs, onRefreshLogs, onClearLogs }) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [exportFormat, setExportFormat] = useState<'compact' | 'verbose'>('verbose');

  const filteredLogs = logs.filter(log => {
    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = query === '' || 
      log.message.toLowerCase().includes(query) ||
      (log.details && log.details.toLowerCase().includes(query)) ||
      log.level.toLowerCase().includes(query);

    return matchesLevel && matchesSearch;
  });

  const handleExportCSV = () => {
    const headers = ["ID", "Timestamp", "Level", "Message", "Details"];
    const rows = filteredLogs.map(log => [
      `"${(log.id || '').replace(/"/g, '""')}"`,
      `"${new Date(log.timestamp).toISOString()}"`,
      `"${(log.level || '').replace(/"/g, '""')}"`,
      `"${(log.message || '').replace(/"/g, '""')}"`,
      `"${(log.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", url);
    downloadAnchor.setAttribute("download", `neurobin_telemetry_logs_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportLogs = () => {
    const sessionData = exportFormat === 'compact'
      ? filteredLogs.map(log => ({
          id: log.id,
          timestamp: log.timestamp,
          level: log.level,
          message: log.message,
          ...(log.details ? { details: log.details } : {})
        }))
      : {
          engine: "NeuroBIN ALEPH-Σ v28.3.1-OMEGA",
          config: {
            projectId: "cantoriano-leyvajf",
            namespace: "ℵ₁",
            targetEndpoint: "satappmx.movil@sat.gob.mx",
            custodySeal: "AEA-LOCKED-512-CANTOR-V25",
            frequencyPulse: "97.050GHz",
            operator: "JOSÉ FRANCISCO CANTORIANO LEYVA (CALF8712186T5)"
          },
          exportedAt: new Date().toISOString(),
          totalLogs: filteredLogs.length,
          schemaVersion: "2.0-VERBOSE",
          logs: filteredLogs
        };

    const jsonIndent = exportFormat === 'compact' ? undefined : 2;
    const dataBlob = new Blob([JSON.stringify(sessionData, null, jsonIndent)], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", url);
    downloadAnchor.setAttribute("download", `neurobin_telemetry_${exportFormat}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="system-logs-panel" className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-2xl p-5 shadow-2xl space-y-4">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#091a12] border border-[#14422b] rounded-lg text-[#00ffcc]">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f5f5f5] flex items-center gap-2 font-mono uppercase tracking-wider">
              Registro de Telemetría y Logs de Sistema
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded">
                {logs.length} Eventos
              </span>
            </h3>
            <p className="text-xs text-[#888888] font-mono">
              Handshakes AppCheck, Pulsos de Frecuencia y Sesiones PCM
            </p>
          </div>
        </div>

        {/* Filter & Actions */}
        <div className="flex flex-wrap items-center gap-2 font-mono">
          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#888888] absolute left-2.5 pointer-events-none" />
            <input
              id="input-log-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar palabras clave..."
              className="bg-[#050505] border border-[#222222] text-[#e0e0e0] text-xs rounded-lg pl-7 pr-2.5 py-1.5 focus:border-[#FF4400] focus:ring-1 focus:ring-[#FF4400] outline-none font-mono placeholder-[#666666] w-44 sm:w-56"
            />
          </div>

          {/* Level Filter */}
          <select
            id="select-log-filter"
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="bg-[#050505] border border-[#222222] text-[#cccccc] text-xs rounded-lg px-2.5 py-1.5 outline-none font-mono"
          >
            <option value="ALL">Todos los Niveles</option>
            <option value="PULSE">PULSE (Frecuencia)</option>
            <option value="SUCCESS">SUCCESS (Éxito)</option>
            <option value="INFO">INFO (Info)</option>
            <option value="WARN">WARN (Alertas)</option>
          </select>

          <button
            id="btn-refresh-logs"
            onClick={onRefreshLogs}
            className="p-2 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#cccccc] rounded-lg transition"
            title="Actualizar Logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Export JSON Format Selector */}
          <select
            id="select-json-export-format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'compact' | 'verbose')}
            className="bg-[#050505] border border-[#222222] text-[#FF4400] text-xs font-bold rounded-lg px-2 py-1.5 outline-none font-mono"
            title="Formato de Esquema JSON"
          >
            <option value="verbose">Esquema Verboso</option>
            <option value="compact">Esquema Compacto</option>
          </select>

          {/* Download JSON Button */}
          <button
            id="btn-export-logs-json"
            onClick={handleExportLogs}
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-[#FF4400] hover:bg-[#ff5500] text-[#050505] font-bold text-xs rounded-lg transition active:scale-95 uppercase tracking-wider shadow-md"
            title={`Exportar Sesión (${exportFormat === 'compact' ? 'Compacto' : 'Verboso'}) a JSON`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          {/* Download CSV Button */}
          <button
            id="btn-export-logs-csv"
            onClick={handleExportCSV}
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-[#1c120c] hover:bg-[#2b1b12] text-[#ff8c00] border border-[#4d2600] font-bold text-xs rounded-lg transition active:scale-95 uppercase tracking-wider shadow-md"
            title="Exportar Logs a Archivo CSV"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            id="btn-clear-logs"
            onClick={onClearLogs}
            className="p-2 bg-[#050505] hover:bg-[#141414] border border-[#222222] text-[#888888] hover:text-[#ff3366] rounded-lg transition"
            title="Limpiar Logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Feed List */}
      <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-3 max-h-64 overflow-y-auto space-y-2 font-mono text-xs">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-6 text-[#666666]">No hay registros para mostrar.</div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-lg bg-[#0d0d0d] border border-[#1f1f1f] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-start sm:items-center space-x-2.5">
                {/* Level Tag */}
                {log.level === 'PULSE' && (
                  <span className="shrink-0 px-2 py-0.5 text-[10px] bg-[#1c120c] text-[#ff8c00] border border-[#4d2600] rounded flex items-center gap-1 font-bold">
                    <Zap className="w-3 h-3 text-[#FF4400]" /> PULSE
                  </span>
                )}
                {log.level === 'SUCCESS' && (
                  <span className="shrink-0 px-2 py-0.5 text-[10px] bg-[#091a12] text-[#00ffcc] border border-[#14422b] rounded flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3 h-3 text-[#00ffcc]" /> OK
                  </span>
                )}
                {log.level === 'INFO' && (
                  <span className="shrink-0 px-2 py-0.5 text-[10px] bg-[#141414] text-[#cccccc] border border-[#2a2a2a] rounded flex items-center gap-1 font-bold">
                    <Info className="w-3 h-3 text-[#aaa]" /> INFO
                  </span>
                )}
                {log.level === 'WARN' && (
                  <span className="shrink-0 px-2 py-0.5 text-[10px] bg-[#2b1800] text-[#ffaa00] border border-[#593300] rounded flex items-center gap-1 font-bold">
                    <AlertTriangle className="w-3 h-3 text-[#ffaa00]" /> WARN
                  </span>
                )}

                <div className="text-[#e0e0e0]">
                  <span>{log.message}</span>
                  {log.details && (
                    <span className="block text-[11px] text-[#888888]">{log.details}</span>
                  )}
                </div>
              </div>

              <span className="text-[10px] text-[#666666] shrink-0 font-mono">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

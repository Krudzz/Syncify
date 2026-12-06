import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileCode2,
  FileText,
  Printer,
  Check,
  Copy,
  Share2,
} from 'lucide-react';
import { LipSyncSession, VISEME_CHART, formatExportData } from '../utils/lipSyncEngine';
import { soundSynth } from '../utils/soundSynth';

interface ExportDopeSheetModalProps {
  isOpen: boolean;
  session: LipSyncSession;
  onClose: () => void;
}

export const ExportDopeSheetModal: React.FC<ExportDopeSheetModalProps> = ({
  isOpen,
  session,
  onClose,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'csv' | 'json' | 'rhubarb' | 'blender'>('csv');
  const [includePdfSheet, setIncludePdfSheet] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const formattedOutput = formatExportData(session, selectedFormat);
  const safeBaseName = session.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const extMap = {
    csv: 'csv',
    json: 'json',
    rhubarb: 'tsv',
    blender: 'py',
  };
  const exportFileName = `${safeBaseName}_${session.fps}fps.${extMap[selectedFormat]}`;

  const handleDownloadFile = () => {
    const mimeMap = {
      csv: 'text/csv;charset=utf-8;',
      json: 'application/json;charset=utf-8;',
      rhubarb: 'text/tab-separated-values;charset=utf-8;',
      blender: 'text/x-python;charset=utf-8;',
    };
    const blob = new Blob([formattedOutput], { type: mimeMap[selectedFormat] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusNotice(`Saved ${exportFileName} to local storage.`);
  };

  const handleDownloadWav = () => {
    const wavUrl = session.audioDataUrl || soundSynth.createWavDataUrlForSession(session);
    const a = document.createElement('a');
    a.href = wavUrl;
    a.download = session.fileName.endsWith('.wav') ? session.fileName : `${safeBaseName}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatusNotice(`Downloaded synchronized WAV audio (${session.fileName}).`);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formattedOutput);
      setCopied(true);
      setStatusNotice('Copied exposure sheet data to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusNotice('Ready to copy from the preview box below.');
    }
  };

  const handlePrintDopeSheet = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          <div>
            <h2 id="export-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Export Synchronized Timing Data ({session.fps} fps)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedFormat('csv')}
              className={`p-3 rounded-xl border text-left transition-colors ${selectedFormat === 'csv'
                ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-blue-600 dark:text-blue-400 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white">Frame List (CSV)</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Spreadsheet exposure sheet
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFormat('rhubarb')}
              className={`p-3 rounded-xl border text-left transition-colors ${selectedFormat === 'rhubarb'
                ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
            >
              <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white">Rhubarb TSV (A–H, X)</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                OpenToonz / Toon Boom / Krita
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFormat('json')}
              className={`p-3 rounded-xl border text-left transition-colors ${selectedFormat === 'json'
                ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
            >
              <FileCode2 className="w-4 h-4 text-amber-600 dark:text-amber-400 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white">Session Data (JSON)</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Full state &amp; keyframe backup
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFormat('blender')}
              className={`p-3 rounded-xl border text-left transition-colors ${selectedFormat === 'blender'
                ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
            >
              <FileCode2 className="w-4 h-4 text-purple-600 dark:text-purple-400 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white">Blender Python (.py)</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                3D Shape Key automation script
              </div>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={includePdfSheet}
              onChange={(e) => setIncludePdfSheet(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Include printable Exposure / Dope Sheet table preview ({session.fps} fps)</span>
          </label>

          {includePdfSheet && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                <span>Preview ({session.fps} fps Exposure / Dope Sheet)</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  File: {exportFileName}
                </span>
              </div>
              <div className="max-h-52 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 px-4 font-semibold">Frame</th>
                      <th className="py-2 px-4 font-semibold">Time (s)</th>
                      <th className="py-2 px-4 font-semibold">Preston Blair Shape</th>
                      <th className="py-2 px-4 font-semibold">Rhubarb</th>
                      <th className="py-2 px-4 font-semibold">Dialogue / Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 font-mono tabular-nums">
                    {session.keys.map((k, idx) => {
                      const def = VISEME_CHART[k.viseme];
                      return (
                        <tr
                          key={`${k.frame}-${idx}`}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                        >
                          <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">
                            {k.frame}
                          </td>
                          <td className="py-2 px-4 text-slate-600 dark:text-slate-400">
                            {k.timeSec.toFixed(3)}
                          </td>
                          <td className="py-2 px-4">
                            <span
                              style={{ backgroundColor: def.colorHex }}
                              className="inline-block px-2 py-0.5 rounded text-[11px] font-sans font-bold text-white"
                            >
                              {k.viseme}
                            </span>
                          </td>
                          <td className="py-2 px-4 font-bold text-slate-700 dark:text-slate-300">
                            {k.rhubarb}
                          </td>
                          <td className="py-2 px-4 font-sans text-slate-600 dark:text-slate-400">
                            {k.note || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Raw Export Payload ({exportFileName})
              </span>
              <button
                type="button"
                onClick={handleCopyText}
                className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Payload'}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-36 leading-relaxed">
              {formattedOutput}
            </pre>
          </div>

          {statusNotice && (
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {statusNotice}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintDopeSheet}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print Dope Sheet (PDF)</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadWav}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download WAV Audio</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadFile}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share / Save {exportFileName}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

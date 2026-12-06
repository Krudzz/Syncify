import React, { useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Download,
  Terminal,
  ShieldCheck,
  PackageCheck,
  FileCode,
  Info,
} from 'lucide-react';
import { FLUTTER_PROJECT_FILES, FlutterSourceFile } from '../data/flutterProjectSource';

export const FlutterStudioInspector: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<FlutterSourceFile>(FLUTTER_PROJECT_FILES[2]);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const handleCopyCode = async (file: FlutterSourceFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedPath(file.path);
      setTimeout(() => setCopiedPath(null), 2000);
    } catch {

    }
  };

  const handleDownloadSingleFile = (file: FlutterSourceFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.path.split('/').pop() || 'source.dart';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadFullBundleScript = () => {
    const lines: string[] = [
      '#!/usr/bin/env bash',
      '# Syncify — Self-Extracting Flutter Project Generator for Antigravity IDE',
      'mkdir -p Syncify/lib/models Syncify/lib/services Syncify/lib/screens Syncify/lib/widgets Syncify/android/app/src/main',
      'cd Syncify || exit 1',
      '',
    ];

    for (const f of FLUTTER_PROJECT_FILES) {
      lines.push(`cat << 'EOF_FILE' > ${f.path}`);
      lines.push(f.content);
      lines.push('EOF_FILE');
      lines.push('');
    }

    lines.push('echo "Flutter project extracted to ./Syncify! Drag and drop into Antigravity IDE and run: flutter pub get && flutter run"');

    const blob = new Blob([lines.join('\n')], { type: 'text/x-shellscript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'setup_Syncify_flutter.sh';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Syncify — Made by Group 'Malunggay Sellers'
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Stated Analysis Approach &amp; Limits</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Approach A (Amplitude)</strong> maps dBFS loudness to mouth openness but cannot distinguish O vs. E or detect M/B/P closures, and background noise opens the mouth.{' '}
            <strong>Approach B (Phonemes → Visemes)</strong> maps English, Filipino, and Hiligaynon scripts/STT to all 9 Preston Blair shapes, though on-device STT lacks word timestamps so manual key editing is supported.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Privacy &amp; Speaker Consent Policy</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Explicit speaker consent checkbox is required prior to microphone capture. Recordings are saved locally inside{' '}
            <code className="font-mono">getApplicationDocumentsDirectory()</code> and never uploaded to any cloud API without explicit opt-in consent. No secret API keys are stored in the APK.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Terminal className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Release APK Build Command</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Run <code className="font-mono">flutter build apk --release</code> inside Antigravity IDE terminal to generate{' '}
            <code className="font-mono">build/app/outputs/flutter-apk/app-release.apk</code> and rename to{' '}
            <code className="font-mono">Syncify.apk</code>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200 px-2 py-1">
            Project Structure
          </div>
          <div className="space-y-1">
            {FLUTTER_PROJECT_FILES.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full px-3 py-2.5 rounded-xl text-left transition-colors flex items-start gap-2.5 ${isSelected
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                >
                  <FileCode className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="overflow-hidden">
                    <div className="text-xs font-mono font-bold truncate">{file.path}</div>
                    <div
                      className={`text-[11px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                    >
                      {file.memberRole}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                {selectedFile.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {selectedFile.description}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyCode(selectedFile)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                {copiedPath === selectedFile.path ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedPath === selectedFile.path ? 'Copied' : 'Copy Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSingleFile(selectedFile)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Save File</span>
              </button>
            </div>
          </div>
          <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-[540px] leading-relaxed">
            {selectedFile.content}
          </pre>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <PackageCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Section 12 Deliverable: Verified pub.dev Packages &amp; Licenses
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 px-4 font-semibold">Package Name</th>
                <th className="py-2.5 px-4 font-semibold">Version</th>
                <th className="py-2.5 px-4 font-semibold">Open-Source License</th>
                <th className="py-2.5 px-4 font-semibold">Purpose in Lip Sync Assistant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 font-mono">
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">record</td>
                <td className="py-2 px-4">^7.1.2</td>
                <td className="py-2 px-4">BSD-3-Clause</td>
                <td className="py-2 px-4 font-sans">Record WAV voice audio &amp; stream 33ms dBFS amplitude samples</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">just_audio</td>
                <td className="py-2 px-4">^0.10.6</td>
                <td className="py-2 px-4">MIT / Apache-2.0</td>
                <td className="py-2 px-4 font-sans">Synced playback, scrub seek, 0.5x slow-motion, and clip looping</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">permission_handler</td>
                <td className="py-2 px-4">^13.0.2</td>
                <td className="py-2 px-4">MIT</td>
                <td className="py-2 px-4 font-sans">Microphone &amp; camera permission requests and denied state recovery</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">path_provider</td>
                <td className="py-2 px-4">^2.1.6</td>
                <td className="py-2 px-4">BSD-3-Clause</td>
                <td className="py-2 px-4 font-sans">Local app documents folder for saving/loading JSON sessions</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">file_picker</td>
                <td className="py-2 px-4">^13.1.0</td>
                <td className="py-2 px-4">MIT</td>
                <td className="py-2 px-4 font-sans">Import existing WAV/MP3 dialogue audio clips</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-bold text-slate-900 dark:text-white">csv &amp; share_plus</td>
                <td className="py-2 px-4">^8.0.0 / ^13.3.1</td>
                <td className="py-2 px-4">MIT / BSD-3-Clause</td>
                <td className="py-2 px-4 font-sans">Export and share frame-by-frame exposure/dope sheets</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import 'package:flutter/material.dart';

class SettingsAboutScreen extends StatelessWidget {
  final bool darkMode;
  final int defaultFps;
  final ValueChanged<bool> onDarkModeChanged;
  final ValueChanged<int> onDefaultFpsChanged;

  const SettingsAboutScreen({
    super.key,
    required this.darkMode,
    required this.defaultFps,
    required this.onDarkModeChanged,
    required this.onDefaultFpsChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings & Analysis Limits')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          SwitchListTile(
            title: const Text('Dark Mode'),
            subtitle: const Text('High-contrast studio theme for animators'),
            value: darkMode,
            onChanged: onDarkModeChanged,
          ),
          ListTile(
            title: const Text('Default Frame Rate (FPS)'),
            subtitle: const Text('24 fps (film/2D) or 30 fps (broadcast/3D)'),
            trailing: SegmentedButton<int>(
              segments: const [
                ButtonSegment(value: 24, label: Text('24 fps')),
                ButtonSegment(value: 30, label: Text('30 fps')),
              ],
              selected: {defaultFps},
              onSelectionChanged: (s) => onDefaultFpsChanged(s.first),
            ),
          ),
          const Divider(height: 32),
          const Text(
            'Analysis Approach & Stated Limitations (Section 4)',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          const Card(
            child: Padding(
              padding: EdgeInsets.all(12),
              child: Text(
                '1. Approach A (Amplitude-based): Maps dBFS loudness to mouth-open levels. Limit: Cannot distinguish vowels of equal volume (O vs. E) or detect M/B/P closures, F/V, or L. Background noise opens the mouth.\n\n'
                '2. Approach B (Speech-to-Text / Script + Phonemes -> Visemes): Splits English, Filipino, and Hiligaynon words into phonemes and maps to the 9 Preston Blair / Rhubarb shapes. Limit: On-device STT does not provide word-level timestamps; timing may need manual key adjustment.\n\n'
                '3. Privacy Note: Voice recordings require explicit speaker consent and remain on-device unless Cloud API is explicitly authorized.',
              ),
            ),
          ),
        ],
      ),
    );
  }
}

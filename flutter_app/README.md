# Syncify — Lip Sync Assistant for Animators

**Course:** CC 206 – Applications Development & Emerging Technologies

**Project Name:** Syncify : A Flutter Mobile App for Animators

## Quick Start: Drag & Drop into Antigravity IDE

This workspace is pre-configured with `.vscode/launch.json`, `.vscode/tasks.json`, and root/subfolder Flutter entrypoints so you can drag and drop the folder straight into **Antigravity IDE** and run immediately:

1. **Web Lip Sync Studio (Interactive Preview & Dope Sheet Exporter):**
   - Simply drag and drop this project folder into **Antigravity IDE**.
   - The workspace task automatically runs `npm install && npm run dev` on folder open, or you can press **F5** ("Antigravity: Launch Web Lip Sync Studio") or drag-and-drop any `.wav`, `.mp3`, or `.json` file directly onto the window.
2. **Flutter Mobile App (Android / Desktop / Emulator in Antigravity IDE):**
   - Select **"Antigravity: Run Flutter App"** from the Run & Debug dropdown (or open `flutter_app/`) and press **F5**, or run:
     ```bash
     cd flutter_app
     flutter pub get
     flutter run
     ```

## 1. Analysis Approaches & Stated Limitations (Section 4)

1. **Approach A: Amplitude-based (Loudness -> Mouth Openness)**
   - **How it works:** Measures audio loudness in dBFS every frame (`level = ((db + 50) / 50).clamp(0.0, 1.0)`) and maps thresholds: `< 0.15` -> Rest, `< 0.40` -> E, `< 0.70` -> O, `>= 0.70` -> A/I, with 1-frame anticipation and 2-frame minimum hold smoothing.
   - **Stated Limits:** Cannot distinguish vowels of similar volume (O vs. E) or detect consonant closures (M/B/P, F/V, L). Background noise can accidentally open the character's mouth.
2. **Approach B: Speech-to-Text / Script + Phonemes -> Visemes (Recommended Default)**
   - **How it works:** Splits spoken or typed dialogue (supporting English, Filipino, and Hiligaynon letter-to-sound rules) into phonemes, maps them to the 9 Preston Blair / Rhubarb visemes, and aligns them across active acoustic syllables.
   - **Stated Limits:** On-device speech recognition provides words without exact phoneme-level timestamps; accuracy depends on noise and language; manual key nudging on the timeline may still be needed for dramatic pauses.
3. **Approach C: Cloud API Alignment (Opt-In with Explicit Consent)**
   - **Stated Limits:** Requires internet connection; audio leaves the device only after explicit user consent dialog; never hard-codes secret API keys inside the APK.

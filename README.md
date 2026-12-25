# BanglaOmar

Windows 11 desktop app for Bangla Unicode typing.

## Install
Run `BanglaOmar-Setup-1.0.0.exe`. Windows SmartScreen may warn because the app is unsigned: click **More info → Run anyway**.

## Features
- **Phonetic typing** (Avro-like): type `ami bhalo achi` → আমি ভালো আছি। Live conversion, conjuncts (kk=ক্ক, kkh=ক্ষ, gy=জ্ঞ), Bangla digits (2026 → ২০২৬), danda (. → ।)
- **Voice typing** (bn-BD, Web Speech API): click 🎤 and speak Bangla. Needs microphone permission + internet. If recognition fails in your environment, Windows dictation (**Win+H**) works in the editor too.
- On-screen Bangla keyboard (clickable), direct Bangla mode, English mode
- Copy, Save/Open .txt (UTF-8), autosave, word/character count, font size, dark mode

## Phonetic notes
- kh=খ gh=ঘ ch=ছ jh=ঝ th=থ dh=ধ ph/f=ফ bh/v=ভ sh=শ, T=ট D=ড N=ণ S=ষ R=ড়
- O=ও/ো (Omar → ওমার), ee/I=ী, oo/U=ূ, oi=ৈ, ou=ৌ, ng=ং, ~=ঁ, :=ঃ
- Word-final o → ো (acho → আছো). Apostrophe breaks conjunct/reph (mor'te → মরতে).

## Develop
```
npm install
npm start          # run
npm run dist       # build Windows NSIS installer (dist/)
```
Built with Electron + electron-builder. Installer can be built from Linux (no Wine needed for NSIS target).

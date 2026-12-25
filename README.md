# BanglaOmar

Windows 11 desktop app for Bangla Unicode typing.

## Install
Run `BanglaOmar-Setup-2.0.1.exe`. Windows SmartScreen may warn because the app is unsigned: click **More info → Run anyway**.

## Features
- **Phonetic typing** (Avro-like): type `ami bhalo achi` → আমি ভালো আছি। Live conversion, conjuncts (kk=ক্ক, kkh=ক্ষ, gy=জ্ঞ), Bangla digits (2026 → ২০২৬), danda (. → ।)
- **Voice typing** (bn-BD): click 🎤 Voice Typing and the app opens the hosted voice page (https://omarfn.github.io/banglaomar/voice.html) in your default browser (Chrome/Edge), because Electron has no Google speech API key and in-app recognition fails with a network error. Speak Bangla there, Copy, and Paste into the editor. Needs microphone permission + internet. Windows dictation (**Win+H**) also works in the editor. Standalone page source: `voice.html` / `voice-web/index.html`.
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


## v2 System-wide
- **F2**: floating overlay, বাংলা Phonetic <-> English toggle, smooth slide/fade animation (backup: Ctrl+Shift+B)
- **F8**: voice typing (Chrome/Edge bn-BD page) + overlay (backup: Ctrl+Shift+V)
- Overlay-তে লিখে **Enter** চাপলে আগের app-এ clipboard paste হয়ে বসে, **Esc** বন্ধ
- Tray icon, Windows চালু হলে minimized শুরু option (tray menu)
- সীমা: paste insertion, কিছু app (admin/game/password field) paste block করতে পারে; সেক্ষেত্রে text clipboard-এ থাকে, নিজে Ctrl+V করুন। Voice-এ internet + Chrome/Edge লাগে, বিকল্প Win+H।

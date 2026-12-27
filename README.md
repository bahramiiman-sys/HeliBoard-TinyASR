# HeliBoard (Web)

A browser-native React + TypeScript rewrite of the privacy-first **HeliBoard-TinyASR** keyboard.

## Features

- **Multilingual Layouts**: Uses HeliBoard's original layout definitions (`QWERTY`, `QWERTZ`, `AZERTY`, `Dvorak`, `Colemak`, `Colemak-DH`, `Workman`, `Bépo`, `Türkçe`, `Русский`, `Ελληνικά`, `فارسی`, `العربية`, `עברית`) plus a live custom `.txt`/`.json` layout editor.
- **Themes & Styles**: Includes all 14 built-in HeliBoard palettes (`Light`, `Dark`, `Darker`, `AMOLED Black`, `Blue Gray`, `Brown`, `Chocolate`, `Cloudy`, `Forest`, `Indigo`, `Ocean`, `Pink`, `Sand`, `Violette`), `Material` / `Rounded` / `Holo` styles, custom color overrides, key borders, Day/Night toggle, and background image upload.
- **Expandable Toolbar & Panels**: Configurable/reorderable toolbar keys, **Emoji Picker** (backed by HeliBoard's emoji assets with search & recents), **Clipboard History** (pin, delete, search, add snippet), **Numpad**, and **D-Pad** cursor navigation.
- **Smart Local Input**: Predictive suggestions, next-word prediction, auto-correct, personal dictionary shortcuts, custom `.txt` wordlist import, spacebar cursor scrubbing, double-space period, shift/caps lock, long-press accent popups, one-handed, split, and floating modes.
- **Voice Typing (ASR)**: Browser-native Web Speech API dictation synced with the active keyboard layout language.
- **Privacy & Backup**: All settings, clipboard clips, learned words, and drafts stay in local browser storage with JSON backup/restore.

## Development

```bash
npm install
npm run dev
npm run build
```

## License

Preserves the original repository's `LICENSE` (GPL-3.0), `LICENSE-Apache-2.0`, and `LICENSE-CC-BY-SA-4.0`.

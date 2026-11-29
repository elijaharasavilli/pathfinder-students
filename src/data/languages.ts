/** Video languages. Single source of truth (admin will edit later). */
export type VideoLanguage = { id: string; label: string; glyph: string; tone: string };

export const VIDEO_LANGUAGES: VideoLanguage[] = [
  { id: "ta", label: "Tamil", glyph: "அ", tone: "bg-ember/15 text-ember" },
  { id: "en", label: "English", glyph: "Aa", tone: "bg-info/15 text-info" },
  { id: "hi", label: "Hindi", glyph: "ह", tone: "bg-xp/15 text-xp" },
  { id: "te", label: "Telugu", glyph: "తె", tone: "bg-success/15 text-success" },
];

export const videoLanguageById = (id: string) => VIDEO_LANGUAGES.find((l) => l.id === id);

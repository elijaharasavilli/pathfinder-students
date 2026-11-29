export type ProgLanguage = { id: string; label: string; short: string };

export const PROGRAMMING_LANGUAGES: ProgLanguage[] = [
  { id: "python", label: "Python", short: "Py" },
  { id: "javascript", label: "JavaScript", short: "JS" },
  { id: "typescript", label: "TypeScript", short: "TS" },
  { id: "java", label: "Java", short: "Jv" },
  { id: "cpp", label: "C++", short: "C++" },
  { id: "csharp", label: "C#", short: "C#" },
  { id: "go", label: "Go", short: "Go" },
  { id: "kotlin", label: "Kotlin", short: "Kt" },
  { id: "swift", label: "Swift", short: "Sw" },
  { id: "dart", label: "Dart", short: "Dt" },
  { id: "sql", label: "SQL", short: "SQL" },
  { id: "r", label: "R", short: "R" },
];

export const progLanguageById = (id: string) => PROGRAMMING_LANGUAGES.find((l) => l.id === id);

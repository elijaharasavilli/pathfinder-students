/** Interview content is authored per role. Each tuple: [group, difficulty, question, outline (| separated), common mistake]. */
export type QGroup = "f" | "p" | "h";
export type Difficulty = "easy" | "medium" | "hard";
export type RawQ = [QGroup, Difficulty, string, string, string];
export type RoleQuestions = Record<string, RawQ[]>;

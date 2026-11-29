/** [question, four options, index of the correct option, step-by-step solution] */
export type RawMcq = [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
export type RawSet = { title: string; questions: RawMcq[] };

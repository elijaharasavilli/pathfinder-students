/** [question, 4 options, index of the correct option] */
export type RawQ = [string, [string, string, string, string], 0 | 1 | 2 | 3];
/** [id, title, minutes, why it matters, practice task, 5 quiz questions] */
export type RawTopic = [string, string, number, string, string, RawQ[]];
export type RawSkillTopics = Record<string, RawTopic[]>;

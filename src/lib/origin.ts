/** Where the last tap happened, so the next screen can grow from it. Browser memory only. */
let origin: { x: number; y: number } | null = null;
export const setOrigin = (x: number, y: number) => { origin = { x, y }; };
export const takeOrigin = () => { const o = origin; origin = null; return o; };

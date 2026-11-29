/** YouTube search sorted by view count (sp=CAM%253D). */
export function youtubeSearchUrl(topicTitle: string, roleName: string | undefined, languageLabel: string | undefined) {
  const q = [topicTitle, roleName, languageLabel].filter(Boolean).join(" ");
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=CAM%253D`;
}
export const youtubeThumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
export const youtubeWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

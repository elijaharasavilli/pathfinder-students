/** Standard head() for a PathFinder page. */
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} — PathFinder` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — PathFinder` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});

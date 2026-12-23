import { parse, type DefaultTreeAdapterMap } from "parse5";

type Node = DefaultTreeAdapterMap["node"];

// Keep image tags ahead of backgrounds, metadata and icons even when the head fills the budget.
export function imageUrls(html: string, limit: number) {
  const root = parse(html);
  const urls = new Set<string>();
  function add(value?: string) {
    if (value && urls.size < limit) urls.add(value);
  }

  for (const source of ["img", "style", "meta", "link"]) {
    const stack: Node[] = [root];
    while (stack.length && urls.size < limit) {
      const node = stack.pop()!;
      // Avoid recursive traversal of deeply nested pages.
      if ("childNodes" in node) {
        const children = "content" in node ? node.content.childNodes : node.childNodes;
        for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
      }
      if (!("tagName" in node) || (source !== "style" && source !== node.tagName)) continue;
      const attr = (name: string) => node.attrs.find(a => a.name === name && !a.prefix)?.value;
      if (source === "img") {
        add(attr("src") || attr("data-src") || attr("data-original"));
        for (const entry of attr("srcset")?.split(",") ?? []) {
          add(entry.trim().split(/\s+/, 1)[0]);
          if (urls.size === limit) break;
        }
      } else if (source === "style") {
        add(attr("style")?.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i)?.[1]);
      } else if (source === "meta") {
        if (attr("property") === "og:image" || attr("name")?.toLowerCase() === "twitter:image") add(attr("content"));
      } else if (attr("rel")?.toLowerCase().includes("icon")) {
        add(attr("href"));
      }
    }
  }
  return Array.from(urls);
}

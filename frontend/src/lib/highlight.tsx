import { createElement, type ReactNode } from "react";
import { common, createLowlight } from "lowlight";

export const lowlight = createLowlight(common);

type HNode = { type: string; value?: string; tagName?: string; properties?: { className?: string[] }; children?: HNode[] };

function toReact(n: HNode, key: number): ReactNode {
  if (n.type === "text") return n.value;
  if (n.type === "element") return createElement(n.tagName ?? "span", { key, className: n.properties?.className?.join(" ") }, n.children?.map(toReact));
  return null;
}

/** Kode berwarna ala VS Code (highlight.js lewat lowlight). Bahasa dideteksi otomatis bila tidak diberikan. */
export function Code({ text, lang }: { text: string; lang?: string }) {
  const tree = (lang && lowlight.registered(lang) ? lowlight.highlight(lang, text) : lowlight.highlightAuto(text)) as unknown as { children: HNode[] };
  return <code className="hljs">{tree.children.map(toReact)}</code>;
}

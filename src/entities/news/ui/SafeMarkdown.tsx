import React, { useMemo } from "react";
import { safeHttpUrl } from "@/shared";

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined) {
      nodes.push(<strong key={`${keyPrefix}-b-${idx}`}>{match[1]}</strong>);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const validHref = safeHttpUrl(match[3]);
      if (validHref) {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${idx}`}
            href={validHref}
            target="_blank"
            rel="noopener noreferrer"
            className="dc-inline-link"
          >
            {match[2]}
          </a>,
        );
      } else {
        nodes.push(match[2]);
      }
    }

    lastIndex = match.index + match[0].length;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function parseMarkdownBlocks(text: string, maxLines: number): React.ReactNode[] {
  const rawLines = text.split(/\r?\n/).slice(0, maxLines);
  const blocks: React.ReactNode[] = [];
  let listItems: { text: string; nested: boolean }[] = [];
  let blockIdx = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const items = listItems;
    listItems = [];
    blocks.push(
      <ul className="dc-list" key={`ul-${blockIdx++}`}>
        {items.map((item, i) => (
          <li key={`li-${i}`} className={item.nested ? "dc-list-nested" : undefined}>
            {renderInline(item.text, `li-${blockIdx}-${i}`)}
          </li>
        ))}
      </ul>,
    );
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed === "…" || trimmed === "...") {
      flushList();
      continue;
    }

    if (rawLine.startsWith("  - ") || rawLine.startsWith("  ◦ ")) {
      listItems.push({ text: rawLine.slice(4).trim(), nested: true });
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
      listItems.push({ text: trimmed.slice(2).trim(), nested: false });
      continue;
    }

    flushList();

    if (trimmed.startsWith("### ")) {
      const idx = blockIdx++;
      blocks.push(
        <div className="dc-section-heading" key={`h-${idx}`}>
          {renderInline(trimmed.slice(4).trim(), `h-${idx}`)}
        </div>,
      );
      continue;
    }

    if (trimmed.startsWith("-# ")) {
      const idx = blockIdx++;
      blocks.push(
        <div className="dc-sub" style={{ marginTop: 6 }} key={`sub-${idx}`}>
          {renderInline(trimmed.slice(3).trim(), `sub-${idx}`)}
        </div>,
      );
      continue;
    }

    const groupMatch = trimmed.match(/^\*\*([^*]{1,48})\*\*$/);
    if (groupMatch && groupMatch[1]) {
      blocks.push(
        <div className="dc-group" key={`g-${blockIdx++}`}>
          {groupMatch[1]}
        </div>,
      );
      continue;
    }

    blocks.push(
      <p className="dc-para" key={`p-${blockIdx++}`}>
        {renderInline(trimmed, `p-${blockIdx}`)}
      </p>,
    );
  }

  flushList();
  return blocks;
}

interface SafeMarkdownProps {
  text: string;
  maxLines?: number;
}

/**
 * Рендерит текст патчноутов строго через React-узлы (без HTML-инъекций и XSS).
 */
export const SafeMarkdown = React.memo(function SafeMarkdown({
  text,
  maxLines = 80,
}: SafeMarkdownProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(text, maxLines), [text, maxLines]);
  return <div className="dc-text">{blocks}</div>;
});

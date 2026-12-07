import React, { useEffect, useState } from 'react';

type KatexModule = typeof import('katex');
let cachedKatex: KatexModule | null = null;
let katexLoadPromise: Promise<KatexModule> | null = null;

function loadKatex(): Promise<KatexModule> {
  if (cachedKatex) return Promise.resolve(cachedKatex);
  if (!katexLoadPromise) {
    katexLoadPromise = Promise.all([
      import('katex'),
      import('katex/dist/katex.min.css'),
    ]).then(([mod]) => {
      const resolved = (mod as unknown as { default?: KatexModule }).default ?? mod;
      cachedKatex = resolved;
      return resolved;
    });
  }
  return katexLoadPromise;
}

const KatexMath: React.FC<{ tex: string; displayMode?: boolean }> = ({ tex, displayMode = false }) => {
  const [loadedKatex, setLoadedKatex] = useState<KatexModule | null>(() => cachedKatex);

  useEffect(() => {
    if (loadedKatex) return;
    let active = true;
    void loadKatex().then((katex) => {
      if (active) {
        setLoadedKatex(katex);
      }
    });
    return () => {
      active = false;
    };
  }, [loadedKatex]);

  const katex = loadedKatex ?? cachedKatex;
  if (!katex) {
    return React.createElement('span', { className: 'markdown-math-fallback' }, tex);
  }
  const html = katex.renderToString(tex, { throwOnError: false, displayMode });
  return React.createElement(displayMode ? 'div' : 'span', {
    className: displayMode ? 'markdown-math-display' : 'markdown-math-inline',
    style: displayMode ? { overflowX: 'auto', margin: '4px 0' } : undefined,
    dangerouslySetInnerHTML: { __html: html },
  });
};

export const renderInlineMarkdown = (text: string): React.ReactNode[] => {
  const parts: React.ReactNode[] = [];
  // Match ``inline code with `backticks` ``, `inline code`, $$display math$$, \[display math\], $inline math$, \(inline math\), **bold**, *italic*, _italic_, <br>
  const regex = /(``(?:[^`]|`(?!`))+``|`[^`]+`|\$\$[^$]+\$\$|\\\[[\s\S]+?\\\]|\$(?!\s)(?:[^$\n]*?[^\s$\\]|[^\s$\\])\$|\\\([^\n]+?\\\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_|<br\s*\/?>)/gi;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      const codeText =
        token.startsWith('``') && token.endsWith('``') && token.length >= 4
          ? token.slice(2, -2)
          : token.slice(1, -1);
      parts.push(
        React.createElement(
          'code',
          {
            key: match.index,
            className: 'markdown-inline-code',
            style: {
              fontFamily: 'var(--font-mono, monospace)',
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: 'var(--accent, #38bdf8)',
              padding: '1px 5px',
              borderRadius: '4px',
              fontSize: '0.9em',
              wordBreak: 'break-word',
            },
          },
          codeText
        )
      );
    } else if (
      ((token.startsWith('$$') && token.endsWith('$$')) ||
        (token.startsWith('\\[') && token.endsWith('\\]'))) &&
      token.length > 4
    ) {
      parts.push(
        React.createElement(KatexMath, {
          key: match.index,
          tex: token.slice(2, -2).trim(),
          displayMode: true,
        })
      );
    } else if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      parts.push(
        React.createElement(KatexMath, {
          key: match.index,
          tex: token.slice(1, -1),
          displayMode: false,
        })
      );
    } else if (token.startsWith('\\(') && token.endsWith('\\)') && token.length > 4) {
      parts.push(
        React.createElement(KatexMath, {
          key: match.index,
          tex: token.slice(2, -2).trim(),
          displayMode: false,
        })
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        React.createElement(
          'strong',
          {
            key: match.index,
            style: { fontWeight: 600, color: 'var(--text-primary)' },
          },
          renderInlineMarkdown(token.slice(2, -2))
        )
      );
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      parts.push(
        React.createElement(
          'em',
          {
            key: match.index,
            style: { fontStyle: 'italic', color: 'var(--text-primary)' },
          },
          renderInlineMarkdown(token.slice(1, -1))
        )
      );
    } else if (token.toLowerCase().startsWith('<br')) {
      parts.push(React.createElement('br', { key: match.index }));
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts;
};

export interface MarkdownListItem {
  text: string;
  children?: MarkdownListItem[];
}

export type LineGroup =
  | { type: 'heading'; level: number; text: string }
  | { type: 'ul'; items: MarkdownListItem[] }
  | { type: 'ol'; items: MarkdownListItem[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | {
      type: 'blockquote';
      lines: string[];
      alertType?: 'note' | 'tip' | 'important' | 'warning' | 'caution';
      alertTitle?: string;
    }
  | { type: 'text'; lines: string[] };

const isTableDelimiter = (line: string): boolean => {
  const trimmed = line.trim();
  if (!trimmed.includes('|') && !trimmed.includes('-')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
};

const parseTableRow = (line: string): string[] => {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
};

export const parseParagraphLines = (para: string): LineGroup[] => {
  const lines = para.split('\n');
  const groups: LineGroup[] = [];

  let ulStack: { indent: number; item: MarkdownListItem }[] = [];
  let olStack: { indent: number; item: MarkdownListItem }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check for Markdown Table: current line has '|' and next line is a delimiter row
    if (
      i + 1 < lines.length &&
      trimmed.includes('|') &&
      isTableDelimiter(lines[i + 1])
    ) {
      ulStack = [];
      olStack = [];
      const headers = parseTableRow(line);
      i++; // advance past delimiter
      const rows: string[][] = [];
      while (i + 1 < lines.length && lines[i + 1].trim().includes('|')) {
        i++;
        rows.push(parseTableRow(lines[i]));
      }
      groups.push({
        type: 'table',
        headers,
        rows,
      });
      continue;
    }

    // Heading (#, ##, ###, ####, #####, ######)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      ulStack = [];
      olStack = [];
      groups.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      continue;
    }

    // Blockquote (> or > [!NOTE])
    const blockquoteMatch = line.match(/^[ \t]*>[ \t]?(.*)$/);
    if (blockquoteMatch) {
      ulStack = [];
      olStack = [];
      const content = blockquoteMatch[1];
      const lastGroup = groups[groups.length - 1];

      if (lastGroup && lastGroup.type === 'blockquote') {
        lastGroup.lines.push(content);
      } else {
        const alertMatch = content.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(.*)$/i);
        if (alertMatch) {
          const alertType = alertMatch[1].toLowerCase() as 'note' | 'tip' | 'important' | 'warning' | 'caution';
          const alertTitle = alertMatch[2].trim() || (alertType.charAt(0).toUpperCase() + alertType.slice(1));
          groups.push({
            type: 'blockquote',
            alertType,
            alertTitle,
            lines: [],
          });
        } else {
          groups.push({
            type: 'blockquote',
            lines: [content],
          });
        }
      }
      continue;
    }

    // Bullet item (- or *)
    const bulletMatch = line.match(/^([ \t]*)[-*]\s+(.*)$/);
    if (bulletMatch) {
      const indent = bulletMatch[1].replace(/\t/g, '  ').length;
      const text = bulletMatch[2];
      const newItem: MarkdownListItem = { text };

      const lastGroup = groups[groups.length - 1];

      // Check if this bullet is a child of an active ordered list item
      if (lastGroup && lastGroup.type === 'ol' && olStack.length > 0 && indent > olStack[olStack.length - 1].indent) {
        while (ulStack.length > 0 && ulStack[ulStack.length - 1].indent >= indent) {
          ulStack.pop();
        }
        if (ulStack.length === 0) {
          const parent = olStack[olStack.length - 1].item;
          if (!parent.children) parent.children = [];
          parent.children.push(newItem);
        } else {
          const parent = ulStack[ulStack.length - 1].item;
          if (!parent.children) parent.children = [];
          parent.children.push(newItem);
        }
        ulStack.push({ indent, item: newItem });
        continue;
      }

      olStack = [];

      if (!lastGroup || lastGroup.type !== 'ul') {
        groups.push({ type: 'ul', items: [newItem] });
        ulStack = [{ indent, item: newItem }];
      } else {
        while (ulStack.length > 0 && ulStack[ulStack.length - 1].indent >= indent) {
          ulStack.pop();
        }

        if (ulStack.length === 0) {
          lastGroup.items.push(newItem);
          ulStack = [{ indent, item: newItem }];
        } else {
          const parent = ulStack[ulStack.length - 1].item;
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(newItem);
          ulStack.push({ indent, item: newItem });
        }
      }
      continue;
    }

    // Numbered item (1. 2. etc.)
    const numberMatch = line.match(/^([ \t]*)\d+\.\s+(.*)$/);
    if (numberMatch) {
      ulStack = [];
      const indent = numberMatch[1].replace(/\t/g, '  ').length;
      const text = numberMatch[2];
      const newItem: MarkdownListItem = { text };

      const lastGroup = groups[groups.length - 1];
      if (!lastGroup || lastGroup.type !== 'ol') {
        groups.push({ type: 'ol', items: [newItem] });
        olStack = [{ indent, item: newItem }];
      } else {
        while (olStack.length > 0 && olStack[olStack.length - 1].indent >= indent) {
          olStack.pop();
        }

        if (olStack.length === 0) {
          lastGroup.items.push(newItem);
          olStack = [{ indent, item: newItem }];
        } else {
          const parent = olStack[olStack.length - 1].item;
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(newItem);
          olStack.push({ indent, item: newItem });
        }
      }
      continue;
    }

    // Normal text line
    ulStack = [];
    olStack = [];
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.type === 'text') {
      lastGroup.lines.push(line);
    } else {
      groups.push({ type: 'text', lines: [line] });
    }
  }

  return groups;
};

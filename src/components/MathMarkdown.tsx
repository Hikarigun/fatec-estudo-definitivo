import React, { useMemo } from 'react';
import katex from 'katex';

interface MathMarkdownProps {
  content: string;
  className?: string;
  inline?: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderKatex(tex: string, displayMode: boolean): string {
  try {
    const cleanTex = tex.replace(/@@LITERAL_DOLLAR@@/g, '\\$');
    return katex.renderToString(cleanTex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

/**
 * Safely splits text into prose and LaTeX math tokens while NEVER confusing
 * Brazilian currency ("R$ 50,00", "US$ 100") with LaTeX math delimiters.
 */
function renderInlineWithMath(raw: string): string {
  // First protect escaped \$ and currency like R$ / US$ / $ followed by space+digit or comma
  const mathTokens: string[] = [];
  const placeholder = (html: string) => {
    const idx = mathTokens.length;
    mathTokens.push(html);
    return `@@MATH_${idx}@@`;
  };

  // 1. Protect currency R$, US$ (horizontal space only + not immediately closing an inline math expression)
  let text = raw.replace(/\\(\$)/g, '@@LITERAL_DOLLAR@@');
  text = text.replace(/(^|[\s(\[—–:;-])(R|US)\$([ \t]*\d)/g, '$1$2@@LITERAL_DOLLAR@@$3');

  // 2. Display math $$...$$ and \[...\]
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) =>
    placeholder(renderKatex(tex, true))
  );
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) =>
    placeholder(renderKatex(tex, true))
  );

  // 3. Inline math \(...\)
  text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) =>
    placeholder(renderKatex(tex, false))
  );

  // 4. Inline math $...$ (must not start/end with space, and must not span blank lines)
  text = text.replace(
    /(?<!\$)\$(?!\s)((?:[^$\n\\]|\\.)+?)(?<!\s)\$(?!\$)/g,
    (_, tex) => placeholder(renderKatex(tex, false))
  );

  // Restore literal dollar signs
  text = text.replace(/@@LITERAL_DOLLAR@@/g, '$');

  // Escape HTML in remaining prose
  text = escapeHtml(text);

  // Inline code `...`
  text = text.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  // Bold **...** and __...__
  text = text.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');

  // Italic *...* and _..._ (careful with snake_case)
  text = text.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em>$1</em>');
  text = text.replace(/(?<![a-zA-Z0-9])_([^_\n]+?)_(?![a-zA-Z0-9])/g, '<em>$1</em>');

  // Superscript/subscript shorthand if any raw ^ or ~ wasn't in LaTeX (keep clean)
  // Restore math HTML tokens
  text = text.replace(/@@MATH_(\d+)@@/g, (_, idxStr) => mathTokens[Number(idxStr)] ?? '');

  return text;
}

function parseTable(lines: string[]): string {
  const splitRow = (line: string) =>
    line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

  const headers = splitRow(lines[0]);
  const bodyRows = lines.slice(2).map(splitRow);

  const thead = `<thead><tr>${headers
    .map((h) => `<th>${renderInlineWithMath(h)}</th>`)
    .join('')}</tr></thead>`;
  const tbody = `<tbody>${bodyRows
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td>${renderInlineWithMath(cell)}</td>`)
          .join('')}</tr>`
    )
    .join('')}</tbody>`;
  return `<div class="overflow-x-auto"><table>${thead}${tbody}</table></div>`;
}

function markdownToHtml(input: string, inline: boolean): string {
  if (!input) return '';
  if (inline) {
    return renderInlineWithMath(input);
  }

  const lines = input.replace(/\r\n/g, '\n').split('\n');
  const htmlBlocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      htmlBlocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Standalone display math block $$...$$
    if (line.trim().startsWith('$$')) {
      const mathLines: string[] = [line.trim().slice(2)];
      if (line.trim().endsWith('$$') && line.trim().length > 4) {
        const inner = line.trim().slice(2, -2);
        htmlBlocks.push(renderKatex(inner, true));
        i++;
        continue;
      }
      i++;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        mathLines.push(lines[i].trim().slice(0, -2));
        i++;
      }
      htmlBlocks.push(renderKatex(mathLines.join('\n'), true));
      continue;
    }

    // Headings ### / ## / #
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls =
        level === 1
          ? 'text-xl font-bold mt-4 mb-2'
          : level === 2
          ? 'text-lg font-bold mt-4 mb-2'
          : level === 3
          ? 'text-base font-bold mt-3 mb-1.5'
          : 'text-sm font-bold mt-2 mb-1';
      htmlBlocks.push(`<h${level} class="${cls}">${renderInlineWithMath(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line.trim())) {
      htmlBlocks.push('<hr class="my-3 border-slate-200 dark:border-slate-700" />');
      i++;
      continue;
    }

    // GFM Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const tableLines: string[] = [line, lines[i + 1]];
      i += 2;
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      htmlBlocks.push(parseTable(tableLines));
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      htmlBlocks.push(`<blockquote>${markdownToHtml(quoteLines.join('\n'), false)}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineWithMath(lines[i].replace(/^\s*[-*•]\s+/, ''))}</li>`);
        i++;
      }
      htmlBlocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineWithMath(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      htmlBlocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Normal paragraph (collect consecutive prose lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(
        lines[i].includes('|') &&
        i + 1 < lines.length &&
        /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    htmlBlocks.push(`<p>${renderInlineWithMath(paraLines.join('<br/>').replace(/<br\/>/g, ' '))}</p>`);
  }

  return htmlBlocks.join('\n');
}

export const MathMarkdown: React.FC<MathMarkdownProps> = ({
  content,
  className = '',
  inline = false,
}) => {
  const html = useMemo(() => markdownToHtml(content, inline), [content, inline]);

  if (inline) {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`exam-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

import { Component, Input, OnChanges, SecurityContext } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import katex from 'katex';

@Component({
  selector: 'app-math-text',
  standalone: true,
  template: `<div [class]="inline ? 'math-inline-wrap' : 'math-prose'" [innerHTML]="renderedHtml"></div>`
})
export class MathTextComponent implements OnChanges {
  @Input() content = '';
  @Input() inline = false;

  renderedHtml: SafeHtml = '';

  constructor(private readonly sanitizer: DomSanitizer) {}

  ngOnChanges(): void {
    const html = this.inline ? this.renderInline(this.content || '') : this.renderMarkdown(this.content || '');
    // Safe: all raw HTML is escaped BEFORE KaTeX produces trusted math HTML spans.
    this.renderedHtml = this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private renderLatex(expr: string, displayMode: boolean): string {
    try {
      return katex.renderToString(expr.trim(), {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false
      });
    } catch {
      return `<code>${this.escapeHtml(expr)}</code>`;
    }
  }

  private renderInline(input: string): string {
    const mathTokens: string[] = [];
    // Stash display math $$...$$ and inline math $...$ before escaping HTML
    let safe = input.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      const idx = mathTokens.push(this.renderLatex(expr, true)) - 1;
      return `@@MATH_${idx}@@`;
    });
    safe = safe.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
      const idx = mathTokens.push(this.renderLatex(expr, false)) - 1;
      return `@@MATH_${idx}@@`;
    });

    safe = this.escapeHtml(safe);
    // Bold **text**
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Inline code `code`
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');

    return safe.replace(/@@MATH_(\d+)@@/g, (_, idx) => mathTokens[Number(idx)] ?? '');
  }

  private renderMarkdown(md: string): string {
    const blocks: string[] = [];
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) { blocks.push('</ul>'); inUl = false; }
      if (inOl) { blocks.push('</ol>'); inOl = false; }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeLists();
        continue;
      }

      if (line.startsWith('$$') && line.endsWith('$$') && line.length > 4) {
        closeLists();
        blocks.push(`<div class="math-display-box">${this.renderLatex(line.slice(2, -2), true)}</div>`);
        continue;
      }

      if (line.startsWith('### ')) {
        closeLists();
        blocks.push(`<h3>${this.renderInline(line.slice(4))}</h3>`);
        continue;
      }

      if (line.startsWith('## ')) {
        closeLists();
        blocks.push(`<h2>${this.renderInline(line.slice(3))}</h2>`);
        continue;
      }

      if (line.startsWith('- ') || line.startsWith('* ')) {
        if (inOl) { blocks.push('</ol>'); inOl = false; }
        if (!inUl) { blocks.push('<ul>'); inUl = true; }
        blocks.push(`<li>${this.renderInline(line.slice(2))}</li>`);
        continue;
      }

      const olMatch = line.match(/^\d+\.\s+(.*)$/);
      if (olMatch) {
        if (inUl) { blocks.push('</ul>'); inUl = false; }
        if (!inOl) { blocks.push('<ol>'); inOl = true; }
        blocks.push(`<li>${this.renderInline(olMatch[1])}</li>`);
        continue;
      }

      closeLists();
      if (line.includes('$$')) {
        blocks.push(`<div class="math-display-box">${this.renderInline(line)}</div>`);
      } else {
        blocks.push(`<p>${this.renderInline(line)}</p>`);
      }
    }

    closeLists();
    return blocks.join('\n');
  }
}

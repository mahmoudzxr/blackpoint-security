import { Buffer } from 'buffer';

export function sanitizeHtml(html: string): string {
  if (!html) return html;
  let sanitized = html;
  sanitized = sanitized.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '');
  sanitized = sanitized.replace(/<iframe[^>]*>([\s\S]*?)<\/iframe>/gi, '');
  sanitized = sanitized.replace(
    /(\s)on[a-zA-Z]+\s*=\s*(['"][^'"]*['"]|[^>\s]+)/gi,
    '$1',
  );
  sanitized = sanitized.replace(
    /href\s*=\s*(['"])\s*javascript:[^'"]*\1/gi,
    'href="#"',
  );
  sanitized = sanitized.replace(
    /src\s*=\s*(['"])\s*javascript:[^'"]*\1/gi,
    'src="#"',
  );
  return sanitized;
}

export function sanitizeSvg(svgBuffer: Buffer): Buffer {
  const content = svgBuffer.toString('utf-8');
  const sanitized = sanitizeHtml(content);
  return Buffer.from(sanitized, 'utf-8');
}


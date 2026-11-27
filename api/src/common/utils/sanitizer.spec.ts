import { sanitizeHtml, sanitizeSvg } from './sanitizer';

describe('Sanitizer Utility', () => {
  describe('sanitizeHtml', () => {
    it('should strip script tags and their contents', () => {
      const input = '<div>Hello <script>alert("XSS")</script> World!</div>';
      const output = sanitizeHtml(input);
      expect(output).toBe('<div>Hello  World!</div>');
    });

    it('should strip iframe tags', () => {
      const input = '<div><iframe src="http://evil.com"></iframe></div>';
      const output = sanitizeHtml(input);
      expect(output).toBe('<div></div>');
    });

    it('should strip inline event handlers', () => {
      const input = '<img src="x" onerror="alert(1)" onclick=\'console.log("click")\' />';
      const output = sanitizeHtml(input);
      expect(output).not.toContain('onerror');
      expect(output).not.toContain('onclick');
      expect(output).toContain('src="x"');
    });

    it('should replace javascript: links with #', () => {
      const input = '<a href="javascript:alert(1)">Click Me</a>';
      const output = sanitizeHtml(input);
      expect(output).toContain('href="#"');
      expect(output).not.toContain('javascript:');
    });
  });

  describe('sanitizeSvg', () => {
    it('should clean up SVG content containing XSS scripts', () => {
      const input = Buffer.from(
        '<svg><rect width="100" height="100" /><script>alert(1)</script></svg>',
        'utf-8',
      );
      const output = sanitizeSvg(input);
      expect(output.toString('utf-8')).toBe(
        '<svg><rect width="100" height="100" /></svg>',
      );
    });
  });
});


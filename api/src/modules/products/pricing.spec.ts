export function piastersToEgp(piasters: number): number {
  return piasters / 100;
}

export function formatEgpPrice(piasters: number): string {
  const egp = piastersToEgp(piasters);
  return `${egp.toFixed(2)} EGP`;
}

export function calculateDiscount(originalPiasters: number, salePiasters: number | null): number {
  if (!salePiasters) return 0;
  return Math.max(0, originalPiasters - salePiasters);
}

describe('Pricing calculations & formatting', () => {
  describe('piastersToEgp', () => {
    it('should correctly convert 1000 piasters to 10.00 EGP', () => {
      expect(piastersToEgp(1000)).toBe(10);
    });
    it('should correctly convert 15050 piasters to 150.50 EGP', () => {
      expect(piastersToEgp(15050)).toBe(150.5);
    });
    it('should return 0 for 0 piasters', () => {
      expect(piastersToEgp(0)).toBe(0);
    });
  });

  describe('formatEgpPrice', () => {
    it('should format 12500 piasters to "125.00 EGP"', () => {
      expect(formatEgpPrice(12500)).toBe('125.00 EGP');
    });
    it('should format 999 piasters to "9.99 EGP"', () => {
      expect(formatEgpPrice(999)).toBe('9.99 EGP');
    });
  });

  describe('calculateDiscount', () => {
    it('should return 0 discount if sale price is null', () => {
      expect(calculateDiscount(5000, null)).toBe(0);
    });
    it('should return 1000 piasters discount if original is 5000 and sale is 4000', () => {
      expect(calculateDiscount(5000, 4000)).toBe(1000);
    });
    it('should return 0 if sale price is higher than original price (invalid state)', () => {
      expect(calculateDiscount(5000, 6000)).toBe(0);
    });
  });
});


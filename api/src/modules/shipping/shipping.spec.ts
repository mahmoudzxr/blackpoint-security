export function calculateShippingFee(governorate: string): number {
  const gov = governorate.trim().toLowerCase();
  if (
    gov.includes('cairo') ||
    gov.includes('القاهرة') ||
    gov.includes('giza') ||
    gov.includes('الجيزة')
  ) {
    return 50;
  }
  if (gov.includes('alex') || gov.includes('الإسكندرية')) {
    return 70;
  }
  return 100;
}

describe('Shipping fee calculations', () => {
  it('should return 50 EGP for Cairo governorate in English', () => {
    expect(calculateShippingFee('Cairo')).toBe(50);
    expect(calculateShippingFee(' cairo ')).toBe(50);
  });
  it('should return 50 EGP for Cairo governorate in Arabic', () => {
    expect(calculateShippingFee('القاهرة')).toBe(50);
  });
  it('should return 50 EGP for Giza governorate', () => {
    expect(calculateShippingFee('Giza')).toBe(50);
    expect(calculateShippingFee('الجيزة')).toBe(50);
  });
  it('should return 70 EGP for Alexandria', () => {
    expect(calculateShippingFee('Alexandria')).toBe(70);
    expect(calculateShippingFee('alex')).toBe(70);
    expect(calculateShippingFee('الإسكندرية')).toBe(70);
  });
  it('should return 100 EGP for Luxor, Aswan, or other governorates', () => {
    expect(calculateShippingFee('Luxor')).toBe(100);
    expect(calculateShippingFee('Aswan')).toBe(100);
    expect(calculateShippingFee('Red Sea')).toBe(100);
    expect(calculateShippingFee('قنا')).toBe(100);
  });
});


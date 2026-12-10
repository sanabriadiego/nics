import { BsPricePipe, formatBs } from './bs-price.pipe';

describe('BsPricePipe', () => {
  const pipe = new BsPricePipe();
  it('formats amounts in bolivianos, including zero and decimals', () => {
    expect(pipe.transform(180)).toBe('180 Bs');
    expect(pipe.transform(0)).toBe('0 Bs');
    expect(formatBs(99.5)).toBe('99,5 Bs');
  });
  it('renders nothing for missing prices', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(null)).toBe('');
  });
});

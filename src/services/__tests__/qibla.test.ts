import { distanceToKaabaKm, qiblaBearing, turnBy, turnHint } from '../qiblaService';

describe('Qibla', () => {
  it('points Rawalpindi a little south of west, about 3,520 km away (the design shows a placeholder 3,640)', () => {
    const lat = 33.5651;
    const lon = 73.0169;
    expect(qiblaBearing(lat, lon)).toBeGreaterThan(253);
    expect(qiblaBearing(lat, lon)).toBeLessThan(257);
    expect(distanceToKaabaKm(lat, lon)).toBeGreaterThan(3500);
    expect(distanceToKaabaKm(lat, lon)).toBeLessThan(3550);
  });

  it('turns the short way round', () => {
    expect(turnBy(255, 224)).toBeCloseTo(31);
    expect(turnBy(10, 350)).toBeCloseTo(20);
    expect(turnBy(350, 10)).toBeCloseTo(-20);
  });

  it('says which way to turn, and when you are facing it', () => {
    expect(turnHint(255, 224)).toMatchObject({ aligned: false, label: 'Turn right 31°', right: true });
    expect(turnHint(255, 290).label).toBe('Turn left 35°');
    expect(turnHint(255, 252).aligned).toBe(true);
  });
});

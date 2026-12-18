import { DepartureDelay } from '../DepartureDelay';

describe('Value Object: DepartureDelay', () => {
  it('klasyfikuje opóźnienie <= 0 oraz brak danych jako ON_TIME ("Na czas") bez animacji', () => {
    const zero = new DepartureDelay(0);
    const negative = new DepartureDelay(-45);
    const nullVal = new DepartureDelay(null);
    const undefinedVal = new DepartureDelay(undefined);

    expect(zero.severity).toBe('ON_TIME');
    expect(zero.formattedText).toBe('Na czas');
    expect(zero.shouldAnimate).toBe(false);
    expect(zero.isDelayed()).toBe(false);

    expect(negative.severity).toBe('ON_TIME');
    expect(nullVal.severity).toBe('ON_TIME');
    expect(undefinedVal.severity).toBe('ON_TIME');
  });

  it('klasyfikuje opóźnienia poniżej 120s jako MINOR z formatem w sekundach', () => {
    const minorShort = new DepartureDelay(30);
    const minorEdge = new DepartureDelay(119);

    expect(minorShort.severity).toBe('MINOR');
    expect(minorShort.formattedText).toBe('+30s');
    expect(minorShort.shouldAnimate).toBe(false);
    expect(minorShort.isDelayed()).toBe(true);

    expect(minorEdge.severity).toBe('MINOR');
    expect(minorEdge.formattedText).toBe('+119s');
    expect(minorEdge.shouldAnimate).toBe(false);
  });

  it('klasyfikuje opóźnienia >= 120s jako MAJOR, zaokrągla minuty w dół i wymusza animację', () => {
    const exactlyTwoMin = new DepartureDelay(120);
    const roundDownMin = new DepartureDelay(179);
    const threeMin = new DepartureDelay(180);

    expect(exactlyTwoMin.severity).toBe('MAJOR');
    expect(exactlyTwoMin.formattedText).toBe('+2 min');
    expect(exactlyTwoMin.shouldAnimate).toBe(true);

    expect(roundDownMin.formattedText).toBe('+2 min');
    expect(threeMin.formattedText).toBe('+3 min');
  });

  it('porównuje poprawnie obiekty za pomocą equals()', () => {
    const delayA = new DepartureDelay(90);
    const delayB = new DepartureDelay(90);
    const delayC = new DepartureDelay(120);

    expect(delayA.equals(delayB)).toBe(true);
    expect(delayA.equals(delayC)).toBe(false);
    expect(delayA.equals(null)).toBe(false);
  });
});
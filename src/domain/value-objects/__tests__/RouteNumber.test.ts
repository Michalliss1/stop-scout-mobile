import { RouteNumber } from '../RouteNumber';

describe('Value Object: RouteNumber', () => {
  it('usuwa prefiksy operatora TRISTAR (>= 10000)', () => {
    const line177 = new RouteNumber(10177);
    const line169 = new RouteNumber('10169');
    const line210 = new RouteNumber(20210);

    expect(line177.value).toBe('177');
    expect(line169.value).toBe('169');
    expect(line210.value).toBe('210');
  });

  it('pozostawia bez zmian standardowe identyfikatory numeryczne (< 10000)', () => {
    expect(new RouteNumber(2).value).toBe('2');
    expect(new RouteNumber('6').value).toBe('6');
    expect(new RouteNumber(199).value).toBe('199');
  });

  it('normalizuje linie alfanumeryczne do wielkich liter i wykrywa linie nocne', () => {
    const nightLower = new RouteNumber('n1');
    const nightUpper = new RouteNumber('N14');
    const tramRepl = new RouteNumber('t1');

    expect(nightLower.value).toBe('N1');
    expect(nightLower.isNightLine()).toBe(true);

    expect(nightUpper.value).toBe('N14');
    expect(nightUpper.isNightLine()).toBe(true);

    expect(tramRepl.value).toBe('T1');
    expect(tramRepl.isNightLine()).toBe(false);
  });

  it('zwraca bezpieczny znak zapytania dla brakujących lub pustych danych', () => {
    expect(new RouteNumber(null).value).toBe('?');
    expect(new RouteNumber(undefined).value).toBe('?');
    expect(new RouteNumber('').value).toBe('?');
    expect(new RouteNumber('   ').value).toBe('?');
  });

  it('porównuje poprawnie dwa obiekty po wartości (Value Equality)', () => {
    const routeA = new RouteNumber(10177);
    const routeB = new RouteNumber('177');
    const routeC = new RouteNumber(12);

    expect(routeA.equals(routeB)).toBe(true);
    expect(routeA.equals(routeC)).toBe(false);
    expect(routeA.equals(null)).toBe(false);
  });
});
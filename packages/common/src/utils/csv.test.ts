import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
  it('séparateur « ; », lignes en CRLF, cellules vides pour null et undefined', () => {
    expect(
      toCsv([
        ['a', 'b', 'c'],
        [1, null, undefined],
      ]),
    ).toBe('a;b;c\r\n1;;');
  });

  it('guillemets autour des cellules qui contiennent « ; », un guillemet ou un saut de ligne', () => {
    expect(toCsv([['Ndiaye; Diop', 'dit "Papi"', 'ligne 1\nligne 2', 'simple']])).toBe(
      '"Ndiaye; Diop";"dit ""Papi""";"ligne 1\nligne 2";simple',
    );
  });

  it('neutralise les formules, garde les numéros et les nombres', () => {
    expect(
      toCsv([['=SOMME(A1:A2)', '@cmd', '-2+3*cmd|x', '+33 6 12 34 56 78', '-5', '06.12']]),
    ).toBe("'=SOMME(A1:A2);'@cmd;'-2+3*cmd|x;+33 6 12 34 56 78;-5;06.12");
  });

  it('une formule qui contient le séparateur est neutralisée puis mise entre guillemets', () => {
    expect(toCsv([['=A1;B1']])).toBe(`"'=A1;B1"`);
  });
});

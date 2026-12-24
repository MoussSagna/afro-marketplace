import { describe, expect, it } from 'vitest';
import { CSV_BOM, decodeCsv, parseCsv, toCsv } from './csv';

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

describe('parseCsv', () => {
  it('relit ce que toCsv écrit (guillemets, « ; », sauts de ligne)', () => {
    const rows = [
      ['Prénom', 'Nom', 'Note'],
      ['Awa', 'Ndiaye; Diop', 'dit "Papi"\nligne 2'],
    ];
    expect(parseCsv(CSV_BOM + toCsv(rows))).toEqual({ rows, separator: ';' });
  });

  it('devine « , » ou la tabulation, ignore les lignes vides et la fin de fichier', () => {
    expect(parseCsv('a,b\n1,"2,5"\n\n,\n')).toEqual({
      rows: [
        ['a', 'b'],
        ['1', '2,5'],
      ],
      separator: ',',
    });
    expect(parseCsv('a\tb\r\n1\t2').rows).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('une seule colonne : séparateur « ; » par défaut ; cellules vides gardées', () => {
    expect(parseCsv('Nom\nDiop')).toEqual({ rows: [['Nom'], ['Diop']], separator: ';' });
    expect(parseCsv('a;;c').rows).toEqual([['a', '', 'c']]);
  });
});

describe('decodeCsv', () => {
  it('UTF-8 : accents, « € » et émojis', () => {
    const text = `${CSV_BOM}Prénom;Sékou;5 €;🎉`;
    expect(decodeCsv(new TextEncoder().encode(text))).toBe(text);
  });

  it('sinon Windows-1252 (Excel sous Windows)', () => {
    // « Prénom;Côte d’Ivoire;5 € »
    const bytes = [...'Pr\u00e9nom;C\u00f4te d\u0092Ivoire;5 \u0080'].map((c) => c.charCodeAt(0));
    expect(decodeCsv(new Uint8Array(bytes))).toBe('Prénom;Côte d’Ivoire;5 €');
    // Un accent en toute fin de fichier : pas la moitié d'un caractère UTF-8.
    expect(decodeCsv(new Uint8Array([0x65, 0xe9]))).toBe('eé');
  });
});

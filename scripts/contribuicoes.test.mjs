import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paraJsonDeContribuicoes } from './contribuicoes.mjs';

test('ordena os dias por data e preserva a contagem, inclusive zero', () => {
  const semanas = [
    { contributionDays: [{ date: '2026-12-08', contributionCount: 4 }, { date: '2026-12-07', contributionCount: 0 }] },
    { contributionDays: [{ date: '2026-12-02', contributionCount: 3 }, { date: '2026-12-01', contributionCount: 1 }] },
  ];
  const agora = new Date('2026-12-18T09:17:00Z');
  const r = paraJsonDeContribuicoes(semanas, agora);
  assert.equal(r.atualizadoEm, agora.toISOString());
  assert.deepEqual(r.dias, [
    { data: '2026-12-01', n: 1 },
    { data: '2026-12-02', n: 3 },
    { data: '2026-12-07', n: 0 },
    { data: '2026-12-08', n: 4 },
  ]);
});

test('semanas vazias geram dias vazios', () => {
  const agora = new Date('2026-12-18T09:17:00Z');
  assert.deepEqual(paraJsonDeContribuicoes([], agora), { atualizadoEm: agora.toISOString(), dias: [] });
});

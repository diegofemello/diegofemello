export function paraJsonDeContribuicoes(semanas, agora) {
  const dias = semanas
    .flatMap((s) => s.contributionDays)
    .map((d) => ({ data: d.date, n: d.contributionCount }))
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  return { atualizadoEm: agora.toISOString(), dias };
}

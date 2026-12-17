export function navigationCommand(text, current, total) {
  const normalized = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.!?,;:]+$/g, '').trim();
  if (/^(?:slide |diapositive |page )?(?:suivante?|d['’]apres)$/.test(normalized)) return Math.min(total, current + 1);
  if (/^(?:slide |diapositive |page )?(?:precedente?|d['’]avant)$/.test(normalized)) return Math.max(1, current - 1);
  const match = normalized.match(/^(?:slide|diapositive|page) (\d+)$/);
  if (match) {
    const page = Number(match[1]);
    if (page >= 1 && page <= total) return page;
  }
  return null;
}

export function matchesNextSlide(speech, nextText, currentText) {
  const words = (value) => new Set(value.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').match(/[a-z]{5,}/g) ?? []);
  const spoken = words(speech);
  const current = words(currentText);
  const distinctive = [...words(nextText)].filter((word) => !current.has(word));
  return distinctive.filter((word) => spoken.has(word)).length >= 2;
}

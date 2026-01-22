function onlyDigits(value: string) {
  // replaceAll suporta regex em JS moderno; no Expo/React Native web funciona bem.
  return value.replaceAll(/\D+/g, '');
}

export function maskPhoneBR(value: string) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return '';

  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);

  if (digits.length <= 2) {
    return `(${ddd}`;
  }

  if (rest.length <= 4) {
    return `(${ddd}) ${rest}`;
  }

  // (11) 99999-9999
  if (rest.length >= 9) {
    const first = rest.slice(0, 5);
    const last = rest.slice(5, 9);
    return `(${ddd}) ${first}-${last}`;
  }

  // (11) 9999-9999
  const first = rest.slice(0, 4);
  const last = rest.slice(4, 8);
  const tail = last.length > 0 ? `-${last}` : '';
  return `(${ddd}) ${first}${tail}`;
}

export function maskDateBR(value: string) {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length === 0) return '';

  const dd = digits.slice(0, 2);
  const mm = digits.slice(2, 4);
  const yyyy = digits.slice(4, 8);

  if (digits.length <= 2) return dd;
  if (digits.length <= 4) return `${dd}/${mm}`;
  return `${dd}/${mm}/${yyyy}`;
}

export function maskTimeHHMM(value: string) {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length === 0) return '';

  const hh = digits.slice(0, 2);
  const mm = digits.slice(2, 4);

  if (digits.length <= 2) return hh;
  return `${hh}:${mm}`;
}

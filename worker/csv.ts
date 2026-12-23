/** RFC 4180-ish CSV: quoted fields, escaped quotes, CRLF or LF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let index = 0;

  const pushField = (): void => {
    row.push(field);
    field = '';
  };
  const pushRow = (): void => {
    pushField();
    rows.push(row);
    row = [];
  };

  while (index < text.length) {
    const char = text.charAt(index);

    if (quoted) {
      if (char === '"') {
        if (text.charAt(index + 1) === '"') {
          field += '"';
          index += 2;
          continue;
        }
        quoted = false;
        index += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }

    if (char === '"' && field.length === 0) {
      quoted = true;
      index += 1;
      continue;
    }
    if (char === ',') {
      pushField();
      index += 1;
      continue;
    }
    if (char === '\r' && text.charAt(index + 1) === '\n') {
      pushRow();
      index += 2;
      continue;
    }
    if (char === '\n' || char === '\r') {
      pushRow();
      index += 1;
      continue;
    }
    field += char;
    index += 1;
  }

  const last = row.length > 0 || field.length > 0;
  if (last) pushRow();
  return rows.filter((values) => values.some((value) => value.trim() !== ''));
}

function cell(value: string | number | null): string {
  const text = value === null ? '' : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function toCsv(rows: (string | number | null)[][]): string {
  return rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

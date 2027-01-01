// Tinggi kolom supaya placeholder terbaca utuh: --d baris di desktop, --m baris di ponsel.
export function fit(placeholder, desktop = 56, mobile = 32) {
  // Alamat panjang pindah ke baris baru secara utuh, jadi baris dihitung per kata.
  const wrap = (line, width) => {
    let rows = 1, used = 0;
    for (const word of line.split(' ')) {
      const length = word.length;
      if (used && used + 1 + length > width) { rows++; used = 0; }
      used += (used ? 1 : 0) + length;
      while (used > width) { rows++; used -= width; }
    }
    return rows;
  };
  const rows = (width) => placeholder.split('\n').reduce((n, line) => n + wrap(line, width), 0);
  return `--d:${rows(desktop)};--m:${rows(mobile)}`;
}

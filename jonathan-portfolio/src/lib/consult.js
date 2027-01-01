// Isi form konsultasi: memeriksa isian, lalu menyusunnya menjadi satu pesan.

/** Nomor WhatsApp dalam bentuk 62812..., atau teks kosong kalau bukan nomor. */
export function phone(value) {
  if (!/^[\d\s()+.-]+$/.test(value.trim())) return '';
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith('8')) digits = `62${digits}`;
  return digits.length >= 10 && digits.length <= 15 ? digits : '';
}

/** Pesan kesalahan per kolom. Objek kosong berarti isian siap dikirim. */
export function check({ name = '', wa = '', site = '', msg = '' }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Isi nama Anda.';
  if (!wa.trim()) errors.wa = 'Isi nomor WhatsApp Anda.';
  else if (!phone(wa)) errors.wa = 'Periksa lagi nomornya. Contoh: 0812-3456-7890';
  if (site.trim() && !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(site.trim())) errors.site = 'Periksa lagi alamatnya. Contoh: situsanda.com';
  if (!msg.trim()) errors.msg = 'Tulis pertanyaan Anda.';
  return errors;
}

export function message({ name = '', wa = '', site = '', msg = '', needs = [], unsure = false }) {
  const lines = [`Halo Jonathan${name.trim() ? `, saya ${name.trim()}` : ''}.`];
  if (needs.length) lines.push(`Saya butuh bantuan untuk ${needs.join(' dan ')}.`);
  if (unsure) lines.push('Saya belum tahu harus mulai dari mana dan ingin minta saran.');
  if (!needs.length && !unsure) lines.push('Saya mau konsultasi soal website saya.');
  if (wa.trim()) lines.push(`WhatsApp: ${wa.trim()}`);
  if (site.trim()) lines.push(`Website: ${site.trim()}`);
  if (msg.trim()) lines.push(`Pertanyaan: ${msg.trim()}`);
  return lines.join('\n');
}

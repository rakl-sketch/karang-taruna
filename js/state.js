// Draf pendaftaran anggota disimpan di memori saja (termasuk password) dan hilang saat halaman ditutup.
const fresh = () => ({ nama: '', bidang: 'Anggota', username: '', email: '', hp: '', password: '', consent: false, samples: [], done: false, err: '' });
export const reg = fresh();
export const resetReg = () => Object.assign(reg, fresh());

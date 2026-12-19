-- Skema awal Supabase untuk Karang Taruna RT 03 / RW 09.
-- STATUS: draf, BELUM dijalankan/diuji pada proyek Supabase nyata. Tinjau sebelum dipakai.
-- Nama kolom snake_case; js/store.js mengubah camelCase <-> snake_case otomatis.

create table if not exists members (
  id text primary key default gen_random_uuid()::text,
  auth_user_id uuid references auth.users(id) on delete set null,
  nama text not null, username text unique, email text unique, hp text, alamat text,
  bidang text default 'Anggota',
  role text not null default 'anggota' check (role in ('anggota','admin','superadmin')),
  status text not null default 'menunggu' check (status in ('aktif','menunggu','nonaktif')),
  wajah text default 'belum', foto text, face_templates jsonb default '[]', consent_at timestamptz,
  bergabung date default current_date
);
create table if not exists events (id text primary key default gen_random_uuid()::text, judul text not null, mulai text, selesai text, lokasi text, deskripsi text, scene text, foto text, absen_vermuk boolean default false, publish boolean default false, rsvp jsonb default '[]');
create table if not exists sessions (id text primary key default gen_random_uuid()::text, event_id text references events(id) on delete cascade, nama text, mulai text, selesai text, status text default 'terjadwal' check (status in ('terjadwal','dibuka','ditutup')));
create table if not exists attendance (id text primary key default gen_random_uuid()::text, sesi_id text references sessions(id) on delete cascade, member_id text references members(id) on delete cascade, status text, waktu text, metode text, jarak numeric, unique (sesi_id, member_id));
create table if not exists announcements (id text primary key default gen_random_uuid()::text, judul text, isi text, tanggal date, penting boolean default false, scene text, foto text);
create table if not exists gallery (id text primary key default gen_random_uuid()::text, judul text, tipe text, scene text, v int, album text, tanggal date, foto text);
create table if not exists officers (id text primary key default gen_random_uuid()::text, member_id text references members(id), jabatan text, bio text, fokus jsonb default '[]', periode text, urut int);
create table if not exists cash (id text primary key default gen_random_uuid()::text, tipe text check (tipe in ('masuk','keluar')), jumlah bigint check (jumlah > 0), tanggal date, kategori text, ket text);
create table if not exists items (id text primary key default gen_random_uuid()::text, nama text, stok int, satuan text, kondisi text, lokasi text, ikon text, foto text);
create table if not exists loans (id text primary key default gen_random_uuid()::text, item_id text references items(id), member_id text references members(id), jumlah int, mulai date, selesai date, keperluan text, catatan text, status text default 'menunggu', dibuat text);

-- Helper peran (security definer agar tidak rekursif terhadap RLS members)
create or replace function current_role_name() returns text language sql stable security definer set search_path = public as
$$ select role from members where auth_user_id = auth.uid() and status = 'aktif' limit 1 $$;
create or replace function is_admin() returns boolean language sql stable as $$ select coalesce(current_role_name() in ('admin','superadmin'), false) $$;
create or replace function is_member() returns boolean language sql stable as $$ select current_role_name() is not null $$;

alter table members enable row level security; alter table events enable row level security; alter table sessions enable row level security;
alter table attendance enable row level security; alter table announcements enable row level security; alter table gallery enable row level security;
alter table officers enable row level security; alter table cash enable row level security; alter table items enable row level security; alter table loans enable row level security;

-- Publik: hanya konten yang memang tampil di halaman publik
create policy pub_events on events for select using (publish or is_admin());
create policy pub_ann on announcements for select using (true);
create policy pub_gallery on gallery for select using (true);
create policy pub_officers on officers for select using (true);
-- Anggota aktif
create policy mem_sessions on sessions for select using (is_member());
create policy mem_cash on cash for select using (is_member());
create policy mem_items on items for select using (is_member());
create policy mem_members_self on members for select using (auth_user_id = auth.uid() or is_member());
create policy mem_att_read on attendance for select using (member_id in (select id from members where auth_user_id = auth.uid()) or is_admin());
create policy mem_loans_read on loans for select using (member_id in (select id from members where auth_user_id = auth.uid()) or is_admin());
create policy mem_loans_ins on loans for insert with check (member_id in (select id from members where auth_user_id = auth.uid()) and status = 'menunggu');
-- Pendaftaran: pengguna baru boleh membuat baris dirinya sendiri dengan status menunggu dan peran anggota
create policy reg_insert on members for insert with check (auth_user_id = auth.uid() and status = 'menunggu' and role = 'anggota');
-- Admin penuh (kecuali perubahan peran, lihat di bawah)
create policy adm_all_events on events for all using (is_admin()) with check (is_admin());
create policy adm_all_sessions on sessions for all using (is_admin()) with check (is_admin());
create policy adm_all_att on attendance for all using (is_admin()) with check (is_admin());
create policy adm_all_ann on announcements for all using (is_admin()) with check (is_admin());
create policy adm_all_gallery on gallery for all using (is_admin()) with check (is_admin());
create policy adm_all_officers on officers for all using (is_admin()) with check (is_admin());
create policy adm_all_cash on cash for all using (is_admin()) with check (is_admin());
create policy adm_all_items on items for all using (is_admin()) with check (is_admin());
create policy adm_all_loans on loans for all using (is_admin()) with check (is_admin());
create policy adm_members on members for all using (is_admin()) with check (is_admin());

-- TODO sebelum produksi:
-- 1) Cegah admin biasa mengubah kolom role (trigger yang hanya mengizinkan superadmin).
-- 2) Absen anggota sebaiknya lewat RPC/Edge Function yang memverifikasi kecocokan wajah di server;
--    saat ini pencocokan terjadi di browser sehingga TIDAK aman terhadap klien yang dimodifikasi.
-- 3) face_templates adalah data biometrik: pertimbangkan tabel terpisah dengan RLS ketat dan enkripsi.
-- 4) Buat bucket Storage untuk foto/video dengan kebijakan akses yang sesuai.

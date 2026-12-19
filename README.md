# KasirKu POS - Fullstack React + Vercel + Supabase Postgres

Aplikasi Point of Sales (POS) sederhana yang siap di-deploy ke **Vercel** menggunakan **React (Vite)**, **Vercel Serverless Functions (`/api/*`)**, dan **Supabase Postgres**.

## Fitur Utama
- **Login & Autentikasi JWT**: Login aman dengan `bcryptjs` + `jsonwebtoken` (role `admin` dan `kasir`).
- **Manajemen User (Admin)**: CRUD user (tambah, edit, nonaktifkan, hapus).
- **Katalog Produk**: CRUD produk lengkap dengan SKU, kategori, harga, stok, dan upload/URL gambar.
- **Kasir / Transaksi**: Keranjang belanja, filter kategori, pencarian produk, diskon, metode pembayaran (`cash`, `qris`, `transfer`), pengurangan stok otomatis.
- **Cetak Struk**: Struk termal siap cetak (`window.print()`) dan riwayat transaksi.

## Setup Database (Supabase)
1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Akun default yang dibuat oleh seed:
   - **Admin**: username `admin`, password `password123`
   - **Kasir**: username `kasir`, password `password123`

## Setup Environment Variables
Salin `.env.example` menjadi `.env` (atau atur di Vercel Project Settings > Environment Variables):
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
JWT_SECRET=ganti-dengan-secret-key-yang-panjang-dan-aman
```

## Endpoint API
- `GET /api/health` - Cek koneksi API & Supabase
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Info user login
- `GET, POST /api/users` - List & tambah user (Admin)
- `GET, PUT, DELETE /api/users/:id` - Detail, update, hapus user (Admin)
- `GET, POST /api/products` - List/cari & tambah produk
- `GET, PUT, DELETE /api/products/:id` - Detail, update, hapus produk
- `GET, POST /api/transactions` - Riwayat & buat transaksi baru
- `GET /api/transactions/:id` - Detail transaksi untuk cetak struk

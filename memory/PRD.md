# Kopi Wangsa Prototype

Original request: buatkan prototype figma, untuk brand kopi wangsa dengan customer journey seperti di gambar dan logo di gambar kedua

## Checklist
- [x] pelanggan melihat ringkasan poin, reward berikutnya, voucher aktif, dan akses cepat ke bantuan
- [x] pelanggan melihat cara mendapatkan poin dan menukar reward
- [x] pelanggan membuka bantuan, memilih kategori masalah, dan mengirim pesan atau komplain
- [x] pelanggan memberi rating dan mengirim ulasan
- [x] pelanggan melihat riwayat aktivitas dan rekomendasi repeat order
- [x] pelanggan melihat manfaat referral, membagikan tautan ajakan, dan memantau referral serta reward
- [x] pelanggan melihat ringkasan pesanan tanpa pembayaran nyata
- [x] pengguna memilih login sebagai customer atau kru Kopi Wangsa
- [x] kru melihat daftar pesanan customer dengan status dan waktu maksimal penyelesaian
- [x] kru melihat menu, stok, dan estimasi waktu yang diperbarui otomatis
- [x] kru melihat alert saat pesanan baru masuk atau stok menu menipis
- [x] kru melihat perhitungan keterlambatan otomatis dan penanda prioritas SLA
- [x] kru menyinkronkan pesanan dan stok melalui tombol POS
- [x] customer mengganti peran dari halaman customer

## Key decisions
- Prototype menggunakan React + FastAPI dan data profil demo yang aman untuk eksplorasi.
- Tidak ada pembayaran nyata; alur berhenti pada ringkasan pesanan sesuai scope.
- Logo aset pengguna dipakai sebagai identitas utama.

## Build log
- 2026-03-11: Initial clickable customer prototype implemented.
- 2026-03-11: Added role-selection login and a crew experience.
- 2026-03-11: Added live-polled crew order queue and menu stock controls.
- 2026-03-11: Added crew alerts, automatic SLA priority, POS sync action, and customer role switching.

## Backlog
- P0: Connect profile and activity to a real authenticated customer account.
- P1: Add authenticated crew permissions and connect the POS sync to a real Wangsa cashier integration.
- P2: Add push notification preferences.
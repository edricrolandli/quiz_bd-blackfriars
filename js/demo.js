// Konten mode demo: kasus contoh yang terpisah dari cerita, soal, dan data quiz yang sebenarnya.
// Nilai expect dihitung dari query solusi. Kalau dataset atau solusi berubah, hitung ulang dengan fingerprint() di check.js.
const dataset = `
CREATE TABLE menu (
  id_menu INT PRIMARY KEY,
  nama VARCHAR(40) NOT NULL,
  harga INT NOT NULL CHECK (harga > 0)
);
CREATE TABLE pelanggan (
  id_pelanggan INT PRIMARY KEY,
  nama VARCHAR(40) NOT NULL,
  distrik VARCHAR(30) NOT NULL
);
CREATE TABLE pesanan (
  id_pesanan INT PRIMARY KEY,
  tanggal DATE NOT NULL,
  id_pelanggan INT NOT NULL REFERENCES pelanggan,
  id_menu INT NOT NULL REFERENCES menu,
  jumlah INT NOT NULL CHECK (jumlah > 0)
);
INSERT INTO menu VALUES
  (1, 'Earl Grey', 4), (2, 'Darjeeling', 6), (3, 'Assam', 5), (4, 'Scone', 3);
INSERT INTO pelanggan VALUES
  (1, 'Clara Finch', 'Holborn'), (2, 'Thomas Reed', 'Southwark'), (3, 'Agnes Moore', 'Holborn'),
  (4, 'Henry Pike', 'Lambeth'), (5, 'Ruth Avery', 'Southwark');
INSERT INTO pesanan VALUES
  (1, '1891-05-01', 1, 1, 2), (2, '1891-05-01', 2, 4, 3), (3, '1891-05-01', 3, 2, 1),
  (4, '1891-05-02', 1, 4, 2), (5, '1891-05-02', 5, 2, 4), (6, '1891-05-03', 3, 3, 2),
  (7, '1891-05-03', 2, 1, 5), (8, '1891-05-04', 5, 4, 4), (9, '1891-05-04', 1, 2, 2);
`;

export const DEMO = {
  dataset,
  replay: { prolog: '' },
  characters: { narasi: { name: '' }, mesin: { name: 'Mesin Analitik' } },
  tableNotes: {
    menu: { desc: 'Daftar menu kedai.', cols: { harga: 'harga satuan, dalam penny' } },
    pelanggan: { desc: 'Pelanggan yang terdaftar.', cols: { distrik: 'wilayah tempat tinggal' } },
    pesanan: { desc: 'Satu baris untuk satu menu yang dipesan.', cols: { jumlah: 'banyaknya porsi' } },
  },
  flow: [
    { kind: 'title', text: 'Mode Demo', sub: 'Kasus contoh: Kedai Teh' },
    { kind: 'scene', bg: 'mesin', lines: [
      { who: 'narasi', text: 'London, Mei 1891. Sebuah kedai teh menitipkan catatan penjualannya ke Mesin Analitik.' },
      { who: 'mesin', text: 'Tiga pertanyaan diterima. Tulis jawabannya dalam SQL.' },
    ] },
    { kind: 'chapter', id: 'demo1' },
    { kind: 'chapter', id: 'demo2' },
    { kind: 'chapter', id: 'demo3' },
    { kind: 'ending' },
  ],
  chapters: {
    demo1: {
      kind: 'select', label: 'Demo 1', points: 30, ordered: true, tables: ['menu', 'pesanan'],
      title: 'Menu Terlaris',
      intro: 'Pemilik kedai ingin tahu menu mana yang menghasilkan uang paling banyak.',
      soal: 'Tampilkan nama menu dan total penjualannya (harga dikali jumlah), urut dari yang terbesar.',
      pakai: 'JOIN, SUM, GROUP BY, ORDER BY', bentuk: 'nama | total',
      catatan: ['Klik nama tabel di Arsip Mesin untuk melihat kolom dan isinya.'],
      hint1: 'Harga ada di menu, jumlah ada di pesanan. Hubungkan lewat id_menu.',
      hint2: 'Kelompokkan per nama menu, lalu jumlahkan harga * jumlah.',
      solution: 'SELECT m.nama, SUM(m.harga * p.jumlah) AS total\nFROM pesanan p\nJOIN menu m ON m.id_menu = p.id_menu\nGROUP BY m.nama\nORDER BY total DESC;',
      expect: { hash: 'd20250d91f990a7dfbd293e62a3cfa3454ed423beec272ca5d53d96621f71ec9', cols: 2, rows: 4, hashUnordered: '738b9a7af978c1e02685152c6ade9ec2bfe757ee6192e730715b4beb65c278dd' },
    },
    demo2: {
      kind: 'select', label: 'Demo 2', points: 30, ordered: false, tables: ['pelanggan', 'pesanan'],
      title: 'Pelanggan yang Belum Memesan',
      intro: 'Ada pelanggan yang terdaftar, tapi belum pernah memesan apa pun.',
      soal: 'Tampilkan nama dan distrik pelanggan yang tidak punya satu pun pesanan.',
      pakai: 'LEFT JOIN atau NOT EXISTS', bentuk: 'nama | distrik',
      hint1: 'LEFT JOIN tetap menampilkan pelanggan yang tidak punya pasangan di tabel pesanan.',
      hint2: 'Baris tanpa pasangan berisi NULL. Saring dengan IS NULL.',
      solution: 'SELECT pl.nama, pl.distrik\nFROM pelanggan pl\nLEFT JOIN pesanan p ON p.id_pelanggan = pl.id_pelanggan\nWHERE p.id_pesanan IS NULL;',
      expect: { hash: 'c92a9bf295d9cd055c0bf1143c9bf4a526e2e1be3330a6592377b053dbb443c7', cols: 2, rows: 1 },
    },
    demo3: {
      kind: 'select', label: 'Demo 3', points: 40, ordered: true, tables: ['menu', 'pesanan'],
      title: 'Penjualan Kumulatif',
      intro: 'Pemilik kedai ingin melihat penjualan bertambah dari hari ke hari.',
      soal: 'Untuk setiap tanggal, tampilkan penjualan hari itu dan penjualan kumulatif sampai hari itu, urut tanggal.',
      pakai: 'CTE, SUM() OVER (ORDER BY ...)', bentuk: 'tanggal | harian | kumulatif',
      hint1: 'Hitung dulu penjualan per tanggal di dalam CTE.',
      hint2: 'Di query luar, pakai SUM(harian) OVER (ORDER BY tanggal).',
      solution: 'WITH per_hari AS (\n    SELECT p.tanggal, SUM(m.harga * p.jumlah) AS harian\n    FROM pesanan p\n    JOIN menu m ON m.id_menu = p.id_menu\n    GROUP BY p.tanggal\n)\nSELECT tanggal, harian, SUM(harian) OVER (ORDER BY tanggal) AS kumulatif\nFROM per_hari\nORDER BY tanggal;',
      expect: { hash: '17e03633a213c446b6bcce9ab9474ac703947eb82e0092522b65ab21b0c78716', cols: 3, rows: 4, hashUnordered: '17e03633a213c446b6bcce9ab9474ac703947eb82e0092522b65ab21b0c78716' },
    },
  },
  end: { title: 'Demo selesai', text: 'Kamu sudah menjawab ketiga soal contoh.' },
  ending: [{ who: 'mesin', bg: 'pagi', text: 'Semua pertanyaan terjawab. Terima kasih sudah mencoba demo ini.' }],
};

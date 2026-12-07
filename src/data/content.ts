import type { Block } from "./articles";

export interface ArticleContent { title: string; excerpt: string; body: Block[]; references: string[] }

export const content: Record<string, ArticleContent> = {
  a1: {
    title: "Antarmuka yang Tenang: Belajar Mengurangi Sebelum Menambah",
    excerpt: "Antarmuka yang baik jarang terasa ramai. Catatan tentang membuang elemen, menata kontras, dan memberi jarak secukupnya.",
    body: [
      { type: "p", text: "Setiap kali membuka desain lama saya, hal pertama yang terasa adalah bising. Ada tiga warna aksen, empat ukuran huruf di satu kartu, garis pembatas di mana-mana. Waktu itu saya mengira semua itu tanda kerja keras. Sekarang saya melihatnya sebagai tanda ketidakberanian memutuskan." },
      { type: "gallery", variant: "hero", seeds: [10, 11, 12], caption: "Tiga iterasi halaman yang sama. Semakin ke kanan, semakin sedikit yang tersisa." },
      { type: "h2", text: "Mulai dari yang bisa dibuang", id: "kurangi" },
      { type: "p", text: "Aturan kerja saya sederhana: sebelum menambah elemen baru, cari satu elemen yang bisa dihapus. Biasanya ketemu. Ikon di samping label yang sudah jelas. Garis di bawah judul yang sudah punya jarak. Bayangan pada kartu yang sudah berada di atas latar berbeda." },
      { type: "p", text: "Cara mengujinya gampang. Hapus elemen itu, lalu tanya diri sendiri apakah ada orang yang akan kehilangan sesuatu. Kalau jawabannya tidak, biarkan hilang." },
      { type: "quote", text: "Desain yang tenang bukan desain yang kosong. Ia desain yang semua isinya sudah membuktikan diri." },
      { type: "h2", text: "Kontras adalah anggaran", id: "kontras" },
      { type: "p", text: "Saya menganggap kontras sebagai anggaran terbatas. Kalau semuanya tebal, tidak ada yang tebal. Kalau tiga tombol berwarna sama pekatnya, mata tidak tahu harus mendarat di mana." },
      { type: "ul", items: [
        "Satu aksi utama per layar, dengan warna paling pekat.",
        "Aksi sekunder memakai garis tipis atau teks saja.",
        "Teks pendukung cukup abu-abu sedang, tetapi tetap lolos rasio kontras 4,5 banding 1.",
        "Warna aksen dipakai untuk makna, bukan hiasan."
      ] },
      { type: "callout", label: "Catatan", text: "Rasio kontras bisa dicek dalam hitungan detik. Saya lakukan itu setiap kali memilih abu-abu baru, karena mata saya sering berbohong di layar yang terang." },
      { type: "image", seed: 13, caption: "Kartu yang sama sebelum dan sesudah dua garis pembatas dihapus.", width: "wide" },
      { type: "h2", text: "Jarak lebih jujur daripada garis", id: "jarak" },
      { type: "p", text: "Garis pembatas sering dipakai untuk menutupi jarak yang salah. Kalau dua kelompok isi terlihat menyatu, biasanya masalahnya bukan kurang garis, melainkan jarak antarkelompok yang sama dengan jarak di dalam kelompok." },
      { type: "h3", text: "Skala yang saya pakai", id: "skala" },
      { type: "p", text: "Saya membatasi jarak pada deret kelipatan empat saja. Pilihan yang sedikit membuat keputusan jadi cepat dan hasilnya konsisten." },
      { type: "code", lang: "css", text: ":root {\n  --space-1: 4px;\n  --space-2: 8px;\n  --space-3: 16px;\n  --space-4: 24px;\n  --space-5: 40px;\n  --space-6: 64px;\n}\n\n.card { padding: var(--space-4); }\n.card + .card { margin-top: var(--space-3); }\n.section { margin-block: var(--space-6); }" },
      { type: "ad" },
      { type: "h2", text: "Proses: dari ramai ke tenang", id: "proses" },
      { type: "ol", items: [
        "Rancang dulu versi lengkap tanpa menahan diri.",
        "Cetak atau perkecil, lalu tandai apa yang pertama kali terbaca.",
        "Hapus semua yang tidak ikut terbaca dalam tiga detik.",
        "Samakan jarak ke skala, lalu periksa kontras.",
        "Diamkan semalam. Buka lagi besok pagi."
      ] },
      { type: "slider", seeds: [14, 15, 16, 17], caption: "Beberapa layar dari proyek lama yang saya rapikan dengan urutan di atas." },
      { type: "h3", text: "Pola yang terulang", id: "pola" },
      { type: "gallery", variant: "masonry", seeds: [18, 19, 10, 15], caption: "Rujukan visual: ruang kosong yang diberi tugas." },
      { type: "p", text: "Dari semua layar itu, polanya sama. Yang terasa tenang selalu punya satu titik fokus, tiga tingkat ukuran huruf paling banyak, dan jarak yang bisa ditebak. Tidak ada trik rahasia." },
      { type: "p", text: "Kalau Anda sedang menatap desain yang terasa kurang, coba hapus dulu sebelum menambah. Sering kali yang kurang cuma ruang bernapas." },
      { type: "divider" }
    ],
    references: [
      "Dieter Rams — Ten Principles for Good Design",
      "Edward Tufte — The Visual Display of Quantitative Information",
      "Robin Williams — The Non-Designer's Design Book",
      "W3C — Web Content Accessibility Guidelines (WCAG) 2.2, kriteria kontras"
    ]
  },

  a2: {
    title: "Menulis untuk Diri Sendiri, Tanpa Penonton",
    excerpt: "Apa yang berubah ketika tulisan tidak harus dibaca siapa pun? Catatan tentang buku harian yang tidak pernah diunggah.",
    body: [
      { type: "p", text: "Selama beberapa tahun saya menulis dengan satu mata melirik ke jumlah pembaca. Tulisan jadi rapi, tapi kosong. Setiap paragraf saya timbang: apakah ini terdengar pintar, apakah ini layak dibagikan." },
      { type: "p", text: "Lalu saya mencoba hal yang membosankan. Setiap malam saya menulis satu halaman di buku tulis, lalu menutupnya. Tidak difoto. Tidak diketik ulang." },
      { type: "h2", text: "Apa yang hilang dan apa yang muncul", id: "hilang-muncul" },
      { type: "p", text: "Yang hilang duluan adalah nada menjelaskan. Saya berhenti memberi konteks pada hal yang saya sendiri sudah tahu. Kalimat jadi pendek dan sering tidak lengkap. Tidak apa-apa, tidak ada yang menilai." },
      { type: "p", text: "Yang muncul belakangan adalah kejujuran kecil. Saya menulis bahwa hari itu saya malas, bahwa rapat tadi bikin kesal, bahwa saya iri pada teman. Hal-hal yang tidak mungkin saya unggah." },
      { type: "quote", text: "Tulisan tanpa penonton tidak perlu menang. Ia hanya perlu jujur." },
      { type: "image", seed: 20, caption: "Buku tulis bergaris yang sudah tiga bulan menemani meja kerja.", width: "wide" },
      { type: "h2", text: "Aturan yang saya pakai", id: "aturan" },
      { type: "ul", items: [
        "Satu halaman, tidak lebih, tidak kurang.",
        "Tulis tangan, supaya tidak tergoda menyunting.",
        "Tidak membaca ulang tulisan minggu ini.",
        "Boleh berhenti di tengah kalimat."
      ] },
      { type: "p", text: "Aturan ketiga paling sulit. Rasanya seperti tidak membuka pesan yang sudah dikirim. Tapi justru di situ gunanya: tulisan itu selesai ketika tinta mengering, bukan ketika dinilai." },
      { type: "callout", label: "Pengecualian", text: "Sebulan sekali saya membaca ulang satu bulan penuh sekaligus. Bukan untuk memperbaiki, melainkan untuk melihat pola. Ternyata saya mengeluh soal hal yang sama berminggu-minggu." },
      { type: "h2", text: "Apakah ini membuat saya menulis lebih baik?", id: "lebih-baik" },
      { type: "p", text: "Jawabannya tidak langsung. Tulisan publik saya tidak otomatis bagus. Tapi saya lebih cepat mulai, dan lebih sedikit menghapus. Latihan tanpa penonton ternyata melatih satu hal: berani menulis kalimat pertama yang jelek." },
      { type: "p", text: "Blog ini tetap ada. Bedanya, sekarang saya tahu mana tulisan yang lahir dari keinginan berbagi, dan mana yang lahir dari keinginan dilihat. Keduanya boleh, asal saya tahu yang mana." },
      { type: "divider" }
    ],
    references: [
      "Natalie Goldberg — Writing Down the Bones",
      "Anne Lamott — Bird by Bird"
    ]
  },

  a3: {
    title: "Berhenti Menata Folder: Catatan Datar dan Pencarian",
    excerpt: "Setelah bertahun-tahun merapikan folder catatan, saya menyerah dan beralih ke satu daftar datar. Hasilnya di luar dugaan.",
    body: [
      { type: "p", text: "Saya pernah punya struktur catatan yang indah. Empat belas folder utama, masing-masing berisi subfolder, dan setiap subfolder punya aturan penamaan. Saya bangga pada sistem itu sampai suatu hari saya butuh nomor referensi dari sebuah rapat dan tidak tahu harus mencarinya di folder yang mana." },
      { type: "h2", text: "Masalah folder", id: "masalah" },
      { type: "p", text: "Folder memaksa saya memutuskan di awal, saat saya paling tidak tahu. Catatan tentang anggaran proyek, apakah masuk Keuangan, Proyek, atau Klien? Saya memilih satu, dan tiga bulan kemudian mencari di yang lain." },
      { type: "ul", items: [
        "Waktu menata lebih lama daripada waktu menulis.",
        "Catatan yang sulit diklasifikasi justru sering ditunda.",
        "Struktur yang rapi memberi rasa aman palsu."
      ] },
      { type: "image", seed: 30, caption: "Daftar catatan datar: urut waktu, tanpa hierarki.", width: "wide" },
      { type: "h2", text: "Cara baru", id: "cara-baru" },
      { type: "p", text: "Sekarang semua catatan masuk ke satu daftar, diurutkan berdasarkan waktu ubah terakhir. Tidak ada folder. Yang ada hanyalah judul yang deskriptif dan pencarian teks penuh." },
      { type: "ol", items: [
        "Tulis catatan baru, berikan judul yang akan saya ketik kalau mencarinya.",
        "Sisipkan satu kata kunci yang mungkin saya lupa, misalnya nama klien.",
        "Cari dengan pencarian, bukan dengan menelusuri.",
        "Catatan yang sudah tidak berguna diarsipkan sebulan sekali."
      ] },
      { type: "quote", text: "Mencari lebih murah daripada merapikan." },
      { type: "callout", label: "Syarat", text: "Cara ini hanya jalan kalau pencariannya cepat dan toleran terhadap salah ketik. Cek itu dulu sebelum pindah." },
      { type: "h2", text: "Setelah tiga bulan", id: "tiga-bulan" },
      { type: "p", text: "Saya kira akan ada kekacauan. Ternyata tidak. Catatan yang sering saya buka naik sendiri ke atas karena sering diubah. Yang jarang disentuh tenggelam, dan memang begitu seharusnya." },
      { type: "p", text: "Satu kehilangan nyata: saya tidak bisa lagi menelusuri sambil lalu dan menemukan catatan lama yang menarik. Sebagai gantinya saya menjadwalkan sepuluh menit tiap Minggu untuk membuka lima catatan acak. Cukup." },
      { type: "image", seed: 31, caption: "Hasil pencarian untuk satu kata, dari tiga tahun catatan." },
      { type: "divider" }
    ],
    references: [
      "David Allen — Getting Things Done",
      "Sönke Ahrens — How to Take Smart Notes",
      "Niklas Luhmann — Communicating with Slip Boxes"
    ]
  },

  a4: {
    title: "Tiga Proyek Sampingan yang Mati di Minggu Ketiga",
    excerpt: "Saya punya tiga proyek sampingan yang gagal, dan ketiganya mati pada titik yang sama. Polanya baru terlihat setelah saya menuliskannya.",
    body: [
      { type: "p", text: "Saya tidak suka menyebut proyek-proyek ini gagal. Tapi kalau jujur, tidak ada satu pun yang dirilis. Ketiganya berhenti di sekitar minggu ketiga, dan baru belakangan saya sadar itu bukan kebetulan." },
      { type: "h2", text: "Tiga proyek itu", id: "tiga-proyek" },
      { type: "h3", text: "Aplikasi pelacak kebiasaan", id: "pelacak" },
      { type: "p", text: "Minggu pertama saya mendesain ikon dan palet warna. Minggu kedua membuat model data. Minggu ketiga baru sadar bahwa saya sendiri tidak pernah memakai pelacak kebiasaan lebih dari sepuluh hari." },
      { type: "h3", text: "Situs resep keluarga", id: "resep" },
      { type: "p", text: "Ini lebih dekat ke hati. Saya sudah mengetik dua puluh resep, lalu terjebak memilih sistem kategori. Tiga minggu menata, nol resep baru." },
      { type: "h3", text: "Alat konversi gambar", id: "konversi" },
      { type: "p", text: "Proyek teknis murni. Berhenti ketika bagian menariknya selesai dan sisanya tinggal antarmuka, pengujian, dan dokumentasi." },
      { type: "image", seed: 40, caption: "Tiga folder proyek, semuanya dengan commit terakhir di bulan yang sama.", width: "wide" },
      { type: "ad" },
      { type: "h2", text: "Polanya", id: "pola" },
      { type: "p", text: "Ketika saya jajarkan, kesamaannya jelas. Minggu pertama penuh energi karena semuanya baru. Minggu kedua masih jalan karena ada kemajuan yang terlihat. Minggu ketiga adalah saat bagian membosankan muncul, dan tidak ada siapa pun yang menunggu hasilnya." },
      { type: "ul", items: [
        "Tidak ada tenggat dari luar.",
        "Tidak ada pengguna selain saya.",
        "Bagian paling menyenangkan selalu dikerjakan lebih dulu.",
        "Cakupannya tidak pernah dipotong."
      ] },
      { type: "quote", text: "Proyek tidak mati karena kehabisan ide. Ia mati karena kehabisan alasan untuk dilanjutkan." },
      { type: "h2", text: "Apa yang saya ubah", id: "ubahan" },
      { type: "ol", items: [
        "Tulis dulu kapan proyek dianggap selesai, dalam satu kalimat.",
        "Cari satu orang yang akan memakainya, sebutkan namanya di catatan.",
        "Kerjakan bagian membosankan pada minggu pertama, bukan terakhir.",
        "Pasang batas empat minggu. Setelah itu rilis apa adanya atau tutup dengan sadar."
      ] },
      { type: "callout", label: "Hasil sementara", text: "Proyek keempat sudah lewat minggu kelima. Kecil, jelek, tapi sudah dipakai dua orang. Saya anggap itu kemajuan." },
      { type: "p", text: "Menutup proyek dengan sadar ternyata terasa jauh lebih ringan daripada membiarkannya membusuk di folder. Satu catatan penutup, satu commit terakhir, selesai." },
      { type: "divider" }
    ],
    references: [
      "Steven Pressfield — The War of Art",
      "Jason Fried dan David Heinemeier Hansson — Rework",
      "Cal Newport — So Good They Can't Ignore You"
    ]
  },

  a5: {
    title: "Editor Teks yang Terasa Seperti Kertas",
    excerpt: "Apa yang membuat sebuah editor terasa ringan? Jawabannya bukan fitur, melainkan latensi, toolbar yang diam, dan fokus.",
    body: [
      { type: "p", text: "Saya sudah mencoba belasan editor untuk menulis. Yang bertahan bukan yang paling kaya fitur, melainkan yang paling cepat hilang dari kesadaran saya. Seperti kertas: Anda tidak memikirkannya saat menulis." },
      { type: "h2", text: "Latensi", id: "latensi" },
      { type: "p", text: "Jeda antara menekan tombol dan melihat huruf muncul adalah hal pertama yang terasa. Di bawah sekitar 50 milidetik, tangan dan mata menyatu. Di atas 100, saya mulai sadar sedang mengetik. Beberapa editor berbasis web melewati batas itu begitu dokumen panjang." },
      { type: "image", seed: 50, caption: "Mengukur jeda ketik dengan rekaman layar 60 bingkai per detik.", width: "wide" },
      { type: "p", text: "Penyebab paling umum bukan komputasi berat, melainkan render ulang yang berlebihan. Satu ketukan memicu penataan ulang seluruh dokumen." },
      { type: "code", lang: "ts", text: "// Hanya render ulang paragraf yang berubah\nfunction onInput(index: number, text: string) {\n  paragraphs[index] = text;\n  requestAnimationFrame(() => renderParagraph(index));\n}\n\n// Simpan di belakang layar, jangan di jalur ketik\nconst save = debounce(() => persist(paragraphs), 800);" },
      { type: "h2", text: "Toolbar yang tidak berteriak", id: "toolbar" },
      { type: "p", text: "Toolbar dengan dua puluh ikon adalah undangan untuk memformat sebelum menulis. Saya lebih suka editor yang menyembunyikan alat sampai dibutuhkan: pilih teks, baru muncul pilihan tebal dan tautan." },
      { type: "quote", text: "Fitur yang tidak dipakai bukan netral. Ia mengambil sedikit perhatian setiap kali terlihat." },
      { type: "ad" },
      { type: "h2", text: "Fokus", id: "fokus" },
      { type: "ul", items: [
        "Satu kolom teks dengan lebar sekitar 65 karakter.",
        "Tidak ada penghitung kata yang terus bergerak.",
        "Mode gelap atau terang mengikuti sistem, tanpa pengaturan.",
        "Markdown di bawah permukaan, hasil rapi di atas."
      ] },
      { type: "callout", label: "Eksperimen", text: "Saya menyembunyikan seluruh antarmuka selama seminggu, kecuali kolom teks. Tulisan saya tidak lebih bagus, tapi saya lebih jarang berhenti untuk memikirkan hal lain." },
      { type: "image", seed: 51, caption: "Editor dalam keadaan paling polos: kolom teks dan kursor." },
      { type: "p", text: "Jadi kalau ada yang bertanya editor apa yang saya sarankan, saya akan balik bertanya: seberapa cepat ia merespons, dan seberapa banyak ia meminta perhatian Anda? Dua jawaban itu menentukan hampir semuanya." },
      { type: "divider" }
    ],
    references: [
      "Jakob Nielsen — Response Times: The 3 Important Limits",
      "Robert Bringhurst — The Elements of Typographic Style",
      "Donald Norman — The Design of Everyday Things"
    ]
  },

  a6: {
    title: "Tiga Hari Tanpa Sinyal di Dataran Tinggi",
    excerpt: "Catatan harian dari tiga hari di dataran tinggi, tempat ponsel hanya jadi senter dan kamera.",
    body: [
      { type: "p", text: "Saya pergi tanpa rencana besar. Satu ransel, dua buku, sebuah buku tulis. Ponsel saya taruh dalam mode pesawat sejak mobil berhenti, dan sinyal memang tidak pernah kembali." },
      { type: "h2", text: "Hari pertama", id: "hari-pertama" },
      { type: "p", text: "Dingin datang lebih cepat dari dugaan. Sore itu saya duduk di teras penginapan dan mengecek ponsel tiga kali dalam sepuluh menit, padahal tahu tidak ada apa-apa di sana. Tangan saya yang mencari, bukan kepala saya." },
      { type: "p", text: "Malamnya kabut turun sampai lampu jalan terlihat seperti bola susu. Saya tidur jam delapan, hal yang sudah bertahun-tahun tidak terjadi." },
      { type: "image", seed: 60, caption: "Kabut pukul lima sore dari teras penginapan.", width: "full" },
      { type: "h2", text: "Hari kedua", id: "hari-kedua" },
      { type: "p", text: "Bangun jam empat tanpa alarm. Berjalan menuju titik pandang bersama beberapa orang asing yang sama-sama diam. Tidak ada yang bicara, dan itu terasa seperti percakapan yang baik." },
      { type: "quote", text: "Bosan ternyata punya tahap. Setelah gelisah, ada tahap tenang yang tidak bisa dipercepat." },
      { type: "ul", items: [
        "Pagi: jalan kaki dua jam, sarapan mi rebus.",
        "Siang: tidur di bawah pohon, membaca separuh buku.",
        "Sore: menulis enam halaman, hampir semuanya tidak penting."
      ] },
      { type: "ad" },
      { type: "h2", text: "Hari ketiga", id: "hari-ketiga" },
      { type: "p", text: "Saya mulai berhenti menghitung jam. Makan ketika lapar, berjalan ketika bosan duduk. Ide-ide kerja yang biasanya berebut tempat di kepala muncul satu-satu, rapi, seperti antrean." },
      { type: "callout", label: "Pelajaran kecil", text: "Gagasan terbaik saya selama perjalanan datang saat sedang mencuci piring, bukan saat sengaja merenung." },
      { type: "image", seed: 61, caption: "Halaman buku tulis di hari ketiga. Tulisannya makin miring, tandanya makin santai.", width: "wide" },
      { type: "h2", text: "Pulang", id: "pulang" },
      { type: "p", text: "Sinyal kembali di kilometer ke-sekian dan ponsel bergetar tanpa henti selama dua menit. Isinya hampir semuanya bisa menunggu. Itu pelajaran yang sudah saya tahu, tapi baru saya rasakan." },
      { type: "p", text: "Saya tidak berubah menjadi orang lain. Tapi seminggu setelahnya, saya mematikan notifikasi pada sebagian besar aplikasi. Cukup untuk disebut oleh-oleh." },
      { type: "divider" }
    ],
    references: [
      "Rebecca Solnit — Wanderlust: A History of Walking",
      "Pico Iyer — The Art of Stillness",
      "Agustinus Wibowo — Selimut Debu"
    ]
  },

  a7: {
    title: "Ide: Jurnal Suara yang Menjadi Draf Tulisan",
    excerpt: "Bayangkan merekam monolog satu menit tiap malam, lalu paginya sudah ada draf tulisan. Berikut sketsa idenya.",
    body: [
      { type: "p", text: "Saya sering punya gagasan bagus saat berjalan atau mandi, dan lupa begitu duduk di depan layar. Ide ini sederhana: bicara dulu, tulis belakangan." },
      { type: "h2", text: "Cara kerja yang saya bayangkan", id: "cara-kerja" },
      { type: "ol", items: [
        "Tekan satu tombol, bicara sampai tiga menit.",
        "Rekaman diubah menjadi teks di perangkat sendiri.",
        "Teks dirapikan: hapus kata pengisi, pisah jadi paragraf.",
        "Pagi harinya muncul draf dengan satu judul usulan."
      ] },
      { type: "callout", label: "Syarat utama", text: "Semua proses harus berjalan lokal. Jurnal suara terlalu pribadi untuk dikirim ke mana-mana." },
      { type: "p", text: "Yang belum saya ketahui: apakah draf hasil ucapan cukup bagus untuk dipoles, atau malah lebih lama dibersihkan daripada ditulis dari nol. Prototipe pertamanya kemungkinan cuma skrip kecil dan satu folder berisi rekaman." }
    ],
    references: []
  },

  a8: {
    title: "Catatan Membaca Desember: Tiga Buku dan Satu Kekecewaan",
    excerpt: "Tiga buku yang menemani akhir tahun, dua yang membekas, dan satu yang membuat saya menutupnya di halaman seratus.",
    body: [
      { type: "p", text: "Desember biasanya bulan untuk menutup tumpukan bacaan. Tahun ini saya menyelesaikan dua dari tiga dan menyerah pada satu." },
      { type: "h2", text: "Yang membekas", id: "membekas" },
      { type: "ul", items: [
        "Sebuah novel pendek tentang seorang penjaga mercusuar. Kalimatnya hemat, dan justru karena itu pelan-pelan menyesakkan.",
        "Kumpulan esai tentang berjalan kaki di kota. Tidak ada kesimpulan besar, hanya mata yang betah memperhatikan.",
      ] },
      { type: "h2", text: "Yang mengecewakan", id: "kecewa" },
      { type: "p", text: "Buku ketiga adalah buku produktivitas yang sedang ramai dibicarakan. Seratus halaman pertama berisi satu gagasan yang diulang dengan contoh berbeda. Saya baru sadar sudah membaca ringkasannya lewat tiga tulisan lain sebelumnya." },
      { type: "callout", label: "Catatan untuk diri sendiri", text: "Berhenti membaca di tengah buku bukan kegagalan. Itu penghematan." }
    ],
    references: []
  },

  a9: {
    title: "Tipografi yang Tidak Mengganggu Bacaan",
    excerpt: "Ukuran, jarak baris, dan lebar kolom: tiga angka yang menentukan apakah tulisan enak dibaca atau melelahkan.",
    body: [
      { type: "p", text: "Pembaca yang baik tidak pernah memuji tipografi. Mereka hanya terus membaca. Itu ukuran keberhasilannya: huruf yang tidak minta diperhatikan." },
      { type: "h2", text: "Ukuran huruf", id: "ukuran" },
      { type: "p", text: "Untuk teks isi di layar, saya mulai dari 18 piksel. Banyak situs memakai 14 atau 15 karena kebiasaan antarmuka aplikasi, padahal artikel dibaca lebih lama dan lebih dekat dengan cara membaca buku." },
      { type: "h2", text: "Jarak baris", id: "jarak-baris" },
      { type: "p", text: "Jarak baris yang terlalu rapat membuat mata tersandung ke baris yang salah. Saya memakai 1,6 kali ukuran huruf untuk paragraf, dan 1,2 sampai 1,3 untuk judul yang lebih besar." },
      { type: "quote", text: "Kalau pembaca harus berusaha menemukan baris berikutnya, tipografinya sedang melawan mereka." },
      { type: "h2", text: "Lebar kolom", id: "lebar-kolom" },
      { type: "p", text: "Angka paling berpengaruh justru yang paling sering diabaikan. Baris yang terlalu panjang melelahkan, yang terlalu pendek memecah ritme. Targetnya sekitar 60 sampai 70 karakter per baris, kira-kira 36 sampai 40 em." },
      { type: "code", lang: "css", text: ".artikel {\n  font-size: 1.125rem;   /* 18px */\n  line-height: 1.6;\n  max-width: 38em;       /* sekitar 65 karakter */\n  margin-inline: auto;\n}\n\n.artikel h2 {\n  font-size: 1.5rem;\n  line-height: 1.25;\n  margin-block: 2.5em 0.75em;\n}" },
      { type: "image", seed: 90, caption: "Paragraf yang sama pada tiga lebar kolom berbeda.", width: "wide" },
      { type: "callout", label: "Pengecualian", text: "Di layar ponsel, kolom otomatis menyempit. Jangan paksa 65 karakter. Pastikan saja ukuran huruf tidak turun di bawah 16 piksel." },
      { type: "ul", items: [
        "Hindari teks rata kiri-kanan tanpa pemenggalan suku kata.",
        "Satu atau dua bobot huruf sudah cukup.",
        "Jarak antarparagraf sekitar 0,75 kali tinggi baris, bukan baris kosong penuh."
      ] },
      { type: "p", text: "Semua angka ini titik awal, bukan hukum. Uji dengan membaca satu halaman penuh. Kalau Anda lupa bahwa sedang membaca huruf, berarti sudah benar." }
    ],
    references: [
      "Robert Bringhurst — The Elements of Typographic Style",
      "Matthew Butterick — Practical Typography",
      "Ellen Lupton — Thinking with Type"
    ]
  },

  a10: {
    title: "Rutinitas Menulis Pagi, Tanpa Alarm dan Tanpa Target Kata",
    excerpt: "Saya berhenti memasang alarm dan target kata. Anehnya, saya justru lebih sering menulis.",
    body: [
      { type: "p", text: "Dulu saya percaya pada target: seribu kata sehari, bangun jam lima. Hasilnya tiga hari bagus, lalu dua minggu merasa bersalah. Sekarang aturannya hampir tidak ada." },
      { type: "h2", text: "Yang saya lepas", id: "dilepas" },
      { type: "ul", items: [
        "Alarm. Saya bangun saat tubuh selesai tidur.",
        "Target kata. Dua kalimat pun dihitung.",
        "Syarat topik. Boleh menulis tentang sarapan.",
        "Pengecekan ponsel sebelum menulis."
      ] },
      { type: "image", seed: 100, caption: "Meja pagi hari: secangkir teh, buku tulis, dan jendela terbuka.", width: "wide" },
      { type: "h2", text: "Yang saya pertahankan", id: "dipertahankan" },
      { type: "p", text: "Hanya dua hal. Pertama, tempat yang sama setiap pagi. Kedua, urutan yang sama: air, teh, buku tulis, baru lainnya. Urutan itu menjadi isyarat. Tubuh saya tahu apa yang berikutnya tanpa perlu dibujuk." },
      { type: "quote", text: "Kebiasaan bertahan bukan karena dipaksa, tetapi karena langkah pertamanya terlalu kecil untuk ditolak." },
      { type: "h2", text: "Kalau tidak sempat", id: "tidak-sempat" },
      { type: "p", text: "Ada pagi-pagi yang terburu-buru. Pada hari seperti itu saya menulis satu kalimat tentang kemarin dan selesai. Tidak ada rantai yang harus dijaga, jadi tidak ada rantai yang bisa putus." },
      { type: "callout", label: "Hasil", text: "Dalam dua bulan, jumlah hari saya menulis naik dari sekitar lima belas menjadi dua puluh enam per bulan. Total katanya justru tidak saya hitung." },
      { type: "ol", items: [
        "Bangun tanpa alarm, minum air.",
        "Duduk di tempat yang sama.",
        "Tulis apa saja, sebanyak apa saja.",
        "Tutup buku. Lanjutkan hari."
      ] },
      { type: "p", text: "Kalau Anda ingin mencoba, mulailah dengan melepas satu aturan, bukan menambah satu." }
    ],
    references: [
      "James Clear — Atomic Habits",
      "B.J. Fogg — Tiny Habits",
      "Julia Cameron — The Artist's Way"
    ]
  },

  a11: {
    title: "Alat yang Saya Pakai Setiap Hari, dan Alat yang Sudah Saya Buang",
    excerpt: "Daftar jujur: lima alat yang bertahan, empat yang saya tinggalkan, dan alasannya masing-masing.",
    body: [
      { type: "p", text: "Setiap beberapa bulan saya mengaudit alat kerja. Pertanyaannya satu: kalau alat ini hilang besok, apakah saya akan membelinya lagi? Kalau tidak, ia pergi." },
      { type: "h2", text: "Yang bertahan", id: "bertahan" },
      { type: "ul", items: [
        "Editor kode ringan. Cepat dibuka, tidak minta pembaruan di tengah kerja.",
        "Terminal dengan beberapa alias pendek. Separuh pekerjaan harian lewat sini.",
        "Buku tulis dan pulpen. Untuk berpikir sebelum menyentuh layar.",
        "Aplikasi catatan datar dengan pencarian. Alasannya sudah saya tulis di artikel lain.",
        "Pengelola kata sandi. Membosankan, dan itu pujian."
      ] },
      { type: "image", seed: 110, caption: "Meja kerja minggu ini: lebih sedikit dari tahun lalu.", width: "wide" },
      { type: "h2", text: "Yang saya buang", id: "dibuang" },
      { type: "ol", items: [
        "Pelacak tugas berfitur lengkap. Saya lebih sering mengaturnya daripada mengerjakan isinya.",
        "Aplikasi pelacak waktu otomatis. Angkanya akurat dan sama sekali tidak mengubah perilaku saya.",
        "Banyak ekstensi peramban. Dari dua puluh, tersisa tiga.",
        "Aplikasi baca-nanti. Tumpukannya berubah menjadi kuburan tautan."
      ] },
      { type: "quote", text: "Alat yang bagus mengurangi gesekan. Alat yang buruk menciptakan pekerjaan baru bernama mengurus alat." },
      { type: "callout", label: "Aturan saring", text: "Alat baru boleh dicoba selama dua minggu. Kalau tidak ada saat saya mengeluh karena ia hilang, saya hapus." },
      { type: "h2", text: "Yang saya pelajari", id: "pelajaran" },
      { type: "p", text: "Hampir semua alat yang saya buang punya satu kesamaan: ia menjanjikan versi diri saya yang lebih teratur. Versi itu tidak pernah datang, dan alatnya tetap duduk di sana menagih perhatian." },
      { type: "p", text: "Sekarang saya lebih suka alat yang membosankan dan sedikit. Yang bisa saya jelaskan fungsinya dalam satu kalimat." }
    ],
    references: [
      "Cal Newport — Digital Minimalism",
      "Marie Kondo — The Life-Changing Magic of Tidying Up",
      "Andrew Hunt dan David Thomas — The Pragmatic Programmer"
    ]
  }
};

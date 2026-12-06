export type NavSectionId =
  | 'beranda'
  | 'petunjuk'
  | 'tujuan'
  | 'miniatur'
  | 'materi'
  | 'evaluasi';

export type LocationId =
  | 'gedung-sekolah'
  | 'halaman-sekolah'
  | 'ruang-kelas'
  | 'perpustakaan'
  | 'kantin'
  | 'taman-sekolah';

export interface ActivityDetail {
  title: string;
  description: string;
  valuePoint: string;
}

export interface SchoolLocationData {
  id: LocationId;
  name: string;
  shortLabel: string;
  summary: string;
  simpleExplanation: string;
  pancasilaValue: string;
  activities: ActivityDetail[];
  cameraTarget: [number, number, number];
  cameraZoom: number;
  hotspotPosition: [number, number, number];
  accentColor: string;
}

export interface GuideStep {
  stepNumber: number;
  title: string;
  description: string;
  controlHint: string;
}

export interface LearningObjective {
  code: string;
  title: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  locationId: LocationId;
  locationLabel: string;
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const HERO_IMAGE_PATH = './src/assets/images/hero_school_diorama_1795399421124.jpg';

export const SCHOOL_LOCATIONS: SchoolLocationData[] = [
  {
    id: 'gedung-sekolah',
    name: 'Gedung Sekolah',
    shortLabel: 'Gedung Utama',
    summary: 'Pusat kegiatan belajar SDN Indonesia Emas yang bersih, tertib, dan ramah bagi seluruh warga sekolah.',
    simpleExplanation:
      'Gedung sekolah adalah rumah kedua kita untuk belajar bersama. Menjaga ketenangan di teras, menyapa guru, dan menjaga kebersihan dinding membuat sekolah terasa nyaman.',
    pancasilaValue: 'Sila ke-3: Persatuan Indonesia',
    activities: [
      {
        title: 'Menyapa dengan Sopan',
        description: 'Siswa tersenyum, memberi salam, dan menyapa teman maupun guru saat tiba di teras sekolah.',
        valuePoint: 'Keramahan dan saling menghormati',
      },
      {
        title: 'Berjalan Tertib di Teras',
        description: 'Anak-anak berjalan rapi menaiki tangga sekolah tanpa berlari atau saling mendorong.',
        valuePoint: 'Kedisiplinan dan kepedulian keselamatan',
      },
      {
        title: 'Merawat Bangunan Sekolah',
        description: 'Menjaga dinding, pintu, dan papan nama sekolah tetap bersih tanpa coretan.',
        valuePoint: 'Rasa memiliki dan tanggung jawab bersama',
      },
    ],
    cameraTarget: [-4.5, 1.4, -7.2],
    cameraZoom: 2.05,
    hotspotPosition: [-4.5, 4.4, -7.2],
    accentColor: '#0284C7',
  },
  {
    id: 'halaman-sekolah',
    name: 'Halaman Sekolah',
    shortLabel: 'Halaman',
    summary: 'Lapangan dan jalur teduh tempat siswa menyapa teman, bermain bersama, dan menjaga persahabatan.',
    simpleExplanation:
      'Di halaman sekolah kita bermain bersama tanpa membeda-bedakan teman. Jika melihat teman sendirian, kita ajak bermain bersama agar semua merasa senang.',
    pancasilaValue: 'Sila ke-2: Kemanusiaan yang Adil dan Beradab',
    activities: [
      {
        title: 'Menyapa dan Berjabat Tangan',
        description: 'Dua siswa bertemu di dekat tangga halaman, saling tersenyum dan berjabat tangan dengan ramah.',
        valuePoint: 'Mempererat tali persaudaraan',
      },
      {
        title: 'Bermain Bersama di Lapangan',
        description: 'Beberapa anak bermain bola bersama dengan sportif, saling mengoper, dan tertawa gembira.',
        valuePoint: 'Kebersamaan tanpa membeda-bedakan',
      },
      {
        title: 'Mengajak Teman yang Sendirian',
        description: 'Seorang anak menghampiri temannya yang duduk sendirian di bangku taman untuk diajak bermain bersama.',
        valuePoint: 'Empati dan sikap peduli terhadap teman',
      },
    ],
    cameraTarget: [0.5, 0.8, 1.6],
    cameraZoom: 2.15,
    hotspotPosition: [0.5, 2.7, 1.6],
    accentColor: '#059669',
  },
  {
    id: 'ruang-kelas',
    name: 'Ruang Kelas',
    shortLabel: 'Ruang Kelas',
    summary: 'Ruang belajar yang rapi dengan kerja sama piket, diskusi kelompok, dan saling meminjamkan alat tulis.',
    simpleExplanation:
      'Di dalam kelas kita belajar bersama. Teman yang kesulitan mengambil buku kita bantu, alat tulis kita pinjamkan saat teman lupa membawa, dan kelas kita bersihkan bersama.',
    pancasilaValue: 'Sila ke-4 & ke-5: Musyawarah dan Gotong Royong',
    activities: [
      {
        title: 'Membantu Mengambil Buku',
        description: 'Seorang siswa membantu temannya meraih buku pelajaran di rak kelas dengan senang hati.',
        valuePoint: 'Tolong-menolong dalam kebaikan',
      },
      {
        title: 'Berdiskusi dan Mendengarkan Teman',
        description: 'Tiga siswa duduk berdiskusi bersama di meja belajar, bergantian berbicara dan saling mendengarkan.',
        valuePoint: 'Menghargai pendapat teman',
      },
      {
        title: 'Berbagi Alat Tulis',
        description: 'Siswa meminjamkan pensil dan penggaris kepada teman sebangkunya yang membutuhkan.',
        valuePoint: 'Kedermawanan dan kepekaan sosial',
      },
      {
        title: 'Membersihkan Kelas Bersama',
        description: 'Siswa bekerja sama menyapu lantai ruang kelas saat tugas piket agar ruang belajar tetap bersih.',
        valuePoint: 'Gotong royong dan tanggung jawab',
      },
    ],
    cameraTarget: [-10.5, 1.1, 0.5],
    cameraZoom: 2.35,
    hotspotPosition: [-10.5, 3.6, 0.5],
    accentColor: '#D97706',
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan',
    shortLabel: 'Perpustakaan',
    summary: 'Ruang baca tenang untuk membaca bersama, mengembalikan buku ke rak, dan mengantre dengan tertib.',
    simpleExplanation:
      'Perpustakaan adalah tempat membaca buku yang tenang. Kita berbicara pelan agar tidak mengganggu teman, mengembalikan buku ke raknya, dan mengantre saat meminjam buku.',
    pancasilaValue: 'Sila ke-5: Keadilan Sosial bagi Seluruh Rakyat Indonesia',
    activities: [
      {
        title: 'Membaca dengan Tenang',
        description: 'Siswa duduk rapi di meja baca membaca buku cerita tanpa membuat kegaduhan.',
        valuePoint: 'Menghormati ketenangan bersama',
      },
      {
        title: 'Membaca Buku Bersama',
        description: 'Dua anak duduk berdampingan berbagi satu buku bergambar sambil berdiskusi pelan.',
        valuePoint: 'Berbagi ilmu dan kebersamaan',
      },
      {
        title: 'Mengembalikan Buku ke Rak',
        description: 'Setelah selesai membaca, siswa menaruh kembali buku ke rak dengan rapi agar mudah dicari teman lain.',
        valuePoint: 'Tanggung jawab menggunakan fasilitas umum',
      },
      {
        title: 'Mengantre di Meja Layanan',
        description: 'Siswa berdiri berurutan dengan sabar menunggu giliran mencatat peminjaman buku.',
        valuePoint: 'Disiplin dan menghargai hak orang lain',
      },
    ],
    cameraTarget: [13.0, 1.0, -6.4],
    cameraZoom: 1.98,
    hotspotPosition: [10.5, 3.6, -5.5],
    accentColor: '#7C3AED',
  },
  {
    id: 'kantin',
    name: 'Kantin',
    shortLabel: 'Kantin',
    summary: 'Area makan sehat tempat siswa mengantre tertib, berbagi makanan, dan makan bersama dengan sopan.',
    simpleExplanation:
      'Saat jam istirahat di kantin, kita mengantre dengan sabar dan tidak menyerobot. Kita juga bisa berbagi camilan dengan teman dan membuang sampah pada tempatnya.',
    pancasilaValue: 'Sila ke-2 & ke-5: Adil dan Tertib Bersama',
    activities: [
      {
        title: 'Mengantre dengan Tertib',
        description: 'Tiga siswa berbaris rapi di jalur antrean kantin menunggu giliran membeli makanan tanpa berebut.',
        valuePoint: 'Sabar dan menghormati giliran',
      },
      {
        title: 'Berbagi Makanan kepada Teman',
        description: 'Seorang anak dengan ramah memberikan kue dan minuman kepada temannya.',
        valuePoint: 'Suka berbagi dengan sesama',
      },
      {
        title: 'Duduk Makan Bersama',
        description: 'Siswa duduk bersama di meja kantin menikmati makanan dengan tertib dan menjaga kebersihan meja.',
        valuePoint: 'Kebersamaan saat waktu istirahat',
      },
    ],
    cameraTarget: [13.8, 0.7, 3.8],
    cameraZoom: 1.92,
    hotspotPosition: [10.8, 3.4, 6.5],
    accentColor: '#DC2626',
  },
  {
    id: 'taman-sekolah',
    name: 'Taman Sekolah',
    shortLabel: 'Taman',
    summary: 'Area hijau tempat siswa bekerja sama menyiram bunga, menyapu jalan setapak, dan mengumpulkan sampah.',
    simpleExplanation:
      'Taman sekolah menjadi indah dan sejuk karena dirawat bersama. Menyiram tanaman, menyapu daun kering, dan memungut sampah bersama membuat pekerjaan cepat selesai.',
    pancasilaValue: 'Sila ke-3: Persatuan dalam Gotong Royong',
    activities: [
      {
        title: 'Menyiram Tanaman Bersama',
        description: 'Dua siswa memegang penyiram tanaman dan menyirami bunga di bak tanaman secara bergantian.',
        valuePoint: 'Peduli lingkungan dan kerja sama',
      },
      {
        title: 'Menyapu Jalan Setapak Taman',
        description: 'Seorang siswa menyapu daun-daun kering di jalur taman menggunakan sapu dengan penuh semangat.',
        valuePoint: 'Rajin dan menjaga kebersihan',
      },
      {
        title: 'Mengumpulkan Sampah ke Tempatnya',
        description: 'Dua anak bekerja sama memungut sampah dan memasukkannya ke tempat sampah terpilah.',
        valuePoint: 'Gotong royong menjaga lingkungan sehat',
      },
    ],
    cameraTarget: [-10.2, 0.8, 9.5],
    cameraZoom: 2.3,
    hotspotPosition: [-10.2, 2.7, 9.5],
    accentColor: '#16A34A',
  },
];

export const GUIDE_STEPS: GuideStep[] = [
  {
    stepNumber: 1,
    title: 'Pilih Lokasi di Miniatur 3D',
    description:
      'Klik langsung bangunan, taman, atau penanda lokasi pada miniatur sekolah 3D untuk memperbesar tampilan dan melihat aktivitas siswa.',
    controlHint: 'Klik kiri pada lokasi atau pilih tombol lokasi di bilah bawah',
  },
  {
    stepNumber: 2,
    title: 'Putar, Geser, dan Perbesar Kamera',
    description:
      'Kamu dapat mengamati kegiatan anak-anak dari berbagai sisi isometrik dengan menggeser atau memperbesar tampilan miniatur.',
    controlHint: 'Seret mouse untuk memutar · Klik kanan/Shift+seret untuk menggeser · Scroll untuk zoom',
  },
  {
    stepNumber: 3,
    title: 'Baca Penjelasan Hidup Rukun',
    description:
      'Setelah memilih lokasi, panel informasi akan muncul berisi contoh sikap hidup rukun yang sedang dilakukan siswa di tempat tersebut.',
    controlHint: 'Tekan tombol "Kembali ke Miniatur Utama" untuk melihat seluruh sekolah lagi',
  },
  {
    stepNumber: 4,
    title: 'Uji Pemahaman di Menu Evaluasi',
    description:
      'Setelah menjelajahi semua lokasi dan membaca materi, kerjakan kuis latihan untuk melihat sejauh mana pemahamanmu.',
    controlHint: 'Buka tab "Evaluasi" di navigasi atas kapan saja',
  },
];

export const LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    code: 'TP 01',
    title: 'Mengenal Makna Hidup Rukun di Sekolah',
    description:
      'Siswa kelas 2 SD mampu memahami arti hidup rukun, yaitu hidup saling menyayangi, menghormati, dan bekerja sama dengan seluruh warga sekolah.',
  },
  {
    code: 'TP 02',
    title: 'Mengidentifikasi Contoh Sikap Rukun di Berbagai Tempat',
    description:
      'Siswa mampu menyebutkan contoh perilaku rukun di halaman sekolah, ruang kelas, perpustakaan, kantin, dan taman sekolah melalui pengamatan miniatur 3D.',
  },
  {
    code: 'TP 03',
    title: 'Menunjukkan Sikap Tolong-Menolong dan Tertib',
    description:
      'Siswa terbiasa berbagi alat tulis, mengantre dengan tertib di kantin dan perpustakaan, serta mengajak teman bermain bersama tanpa membeda-bedakan.',
  },
  {
    code: 'TP 04',
    title: 'Bekerja Sama Menjaga Kebersihan Sekolah',
    description:
      'Siswa menyadari pentingnya gotong royong dalam piket kelas dan merawat tanaman di taman sekolah agar lingkungan belajar tetap asri dan nyaman.',
  },
];

export const EVALUATION_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    locationId: 'halaman-sekolah',
    locationLabel: 'Halaman Sekolah',
    scenario: 'Saat jam istirahat di halaman sekolah, Lani melihat Edo duduk sendirian di bangku taman.',
    question: 'Sikap hidup rukun yang sebaiknya dilakukan Lani adalah...',
    options: [
      'Menghampiri Edo dan mengajaknya bermain bersama teman-teman',
      'Membiarkan Edo sendirian karena belum terlalu akrab',
      'Menertawakan Edo karena tidak ikut bermain bola',
    ],
    correctIndex: 0,
    explanation: 'Mengajak teman yang sendirian untuk bermain bersama adalah wujud kepedulian dan persahabatan di sekolah.',
  },
  {
    id: 'q2',
    locationId: 'ruang-kelas',
    locationLabel: 'Ruang Kelas',
    scenario: 'Beni lupa membawa pensil saat pelajaran menggambar di ruang kelas. Siti membawa dua pensil.',
    question: 'Apa yang sebaiknya dilakukan Siti?',
    options: [
      'Menyembunyikan pensilnya agar tidak dipinjam',
      'Meminjamkan satu pensil kepada Beni dengan senang hati',
      'Menyuruh Beni pulang mengambil pensil sendiri',
    ],
    correctIndex: 1,
    explanation: 'Berbagi dan meminjamkan alat tulis kepada teman yang membutuhkan mencerminkan sikap saling menolong di kelas.',
  },
  {
    id: 'q3',
    locationId: 'perpustakaan',
    locationLabel: 'Perpustakaan',
    scenario: 'Dayu sudah selesai membaca buku cerita di perpustakaan sekolah dan bel masuk segera berbunyi.',
    question: 'Tindakan yang benar sebelum Dayu keluar dari perpustakaan adalah...',
    options: [
      'Meninggalkan buku terbuka di atas meja baca',
      'Mengembalikan buku ke rak semula dengan rapi',
      'Membawa pulang buku tanpa izin petugas perpustakaan',
    ],
    correctIndex: 1,
    explanation: 'Mengembalikan buku ke rak membantu menjaga kerapian perpustakaan sehingga teman lain mudah menemukannya.',
  },
  {
    id: 'q4',
    locationId: 'kantin',
    locationLabel: 'Kantin',
    scenario: 'Di depan etalase kantin sudah ada beberapa siswa yang sedang berdiri berbaris menunggu giliran.',
    question: 'Jika Udin ingin membeli makanan di kantin, ia harus...',
    options: [
      'Berdiri di barisan paling belakang dan mengantre dengan tertib',
      'Menyelip ke depan karena merasa sudah sangat lapar',
      'Mendorong teman di depannya agar cepat selesai',
    ],
    correctIndex: 0,
    explanation: 'Mengantre dengan tertib menunjukkan sikap adil, sabar, dan menghormati hak teman lain di kantin.',
  },
  {
    id: 'q5',
    locationId: 'taman-sekolah',
    locationLabel: 'Taman Sekolah',
    scenario: 'Banyak daun kering berserakan di jalan setapak taman sekolah setelah angin bertiup kencang.',
    question: 'Bagaimana cara menjaga kebersihan taman sekolah bersama-sama?',
    options: [
      'Menunggu petugas kebersihan datang membersihkan sendirian',
      'Bekerja sama menyapu jalan setapak dan membuang sampah ke tempat sampah',
      'Menendang daun kering ke pot tanaman agar tidak terlihat',
    ],
    correctIndex: 1,
    explanation: 'Gotong royong membersihkan taman membuat lingkungan sekolah bersih lebih cepat dan menumbuhkan kerukunan.',
  },
  {
    id: 'q6',
    locationId: 'ruang-kelas',
    locationLabel: 'Ruang Kelas',
    scenario: 'Kelompok belajar kelas 2 sedang berdiskusi menentukan tugas piket harian.',
    question: 'Saat ada teman yang sedang menyampaikan pendapat, sikap kita sebaiknya...',
    options: [
      'Mendengarkan dengan tenang sampai teman selesai berbicara',
      'Memotong pembicaraannya karena pendapat kita lebih bagus',
      'Mengobrol sendiri dengan teman sebangku',
    ],
    correctIndex: 0,
    explanation: 'Mendengarkan teman saat berbicara adalah bentuk rasa hormat agar diskusi kelompok berjalan rukun.',
  },
];

import type { LearningArticle } from '@/domain/models'

export const LEARNING_ARTICLES: LearningArticle[] = [
  {
    slug: 'what-is-soil-health',
    category: 'soil_basics',
    readingMinutes: 4,
    title: { en: 'What is soil health?', id: 'Apa itu kesehatan tanah?' },
    summary: {
      en: 'An introduction to soil as a living system balancing chemical, physical, and biological functions.',
      id: 'Pengantar tanah sebagai sistem hidup yang menyeimbangkan fungsi kimia, fisik, dan biologis.',
    },
    intro: {
      en: 'Soil is more than dirt holding plants upright. Healthy soil stores water, lets roots breathe, cycles nutrients, and supports beneficial life beneath the surface.',
      id: 'Tanah lebih dari sekadar media penopang tanaman. Tanah sehat menyimpan air, memberi oksigen pada akar, mendaur hara, dan mendukung kehidupan organisme bermanfaat.',
    },
    sections: [
      {
        heading: { en: 'Three connected dimensions', id: 'Tiga dimensi yang saling terhubung' },
        body: {
          en: 'Agronomists group soil indicators into chemical (pH, nutrients, salinity), physical (moisture, texture, structure, compaction, drainage), and biological (organic matter, decomposition, living organisms). Strong results in one dimension cannot fully replace weakness in another.',
          id: 'Ahli agronomi mengelompokkan indikator tanah menjadi kimia (pH, hara, salinitas), fisik (kelembapan, tekstur, struktur, pemadatan, drainase), dan biologis (bahan organik, dekomposisi, organisme hidup). Keunggulan satu dimensi tidak menutupi kelemahan dimensi lain.',
        },
      },
      {
        heading: { en: 'Why beginners should observe first', id: 'Mengapa pemula perlu mengamati dulu' },
        body: {
          en: 'Even without laboratory equipment, noting drainage speed, soil firmness, moisture at root depth, and compost use reveals valuable clues before buying inputs.',
          id: 'Bahkan tanpa alat laboratorium, mencatat kecepatan drainase, kepadatan tanah, kelembapan di kedalaman akar, dan penggunaan kompos memberi petunjuk berharga sebelum membeli pupuk.',
        },
      },
    ],
    practicalExamples: {
      en: ['Compare a loose composted bed with a compacted footpath beside it after rain.'],
      id: ['Bandingkan bedeng kompos gembur dengan jalur pijakan padat setelah hujan.'],
    },
    commonMistakes: {
      en: ['Treating fertilizer as the only fix for weak plants.', 'Leaving bare soil exposed to intense sun and rain.'],
      id: ['Menganggap pupuk sebagai satu-satunya solusi tanaman lemah.', 'Membiarkan tanah terbuka tanpa mulsa di bawah terik matahari dan hujan.'],
    },
    keyTakeaways: {
      en: ['Soil health combines chemical, physical, and biological conditions.', 'Start with simple physical observations when lab tests are unavailable.'],
      id: ['Kesehatan tanah menggabungkan kondisi kimia, fisik, dan biologis.', 'Mulai dari observasi fisik sederhana bila uji lab belum tersedia.'],
    },
    glossary: [{ term: 'Root zone', definition: { en: 'The volume of soil where plant roots actively grow and absorb water and nutrients.', id: 'Bagian tanah tempat akar aktif tumbuh dan menyerap air serta hara.' } }],
    relatedSlugs: ['soil-fertility-vs-soil-health', 'why-soil-ph-matters', 'why-organic-matter-matters'],
    referenceNote: 'General soil-health concepts aligned with FAO and USDA NRCS educational principles.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'why-soil-ph-matters',
    category: 'soil_ph',
    readingMinutes: 5,
    title: { en: 'Why soil pH matters', id: 'Mengapa pH tanah penting' },
    summary: {
      en: 'How acidity and alkalinity influence nutrient availability — and why one pH never fits every crop.',
      id: 'Bagaimana keasaman dan kebasaan memengaruhi ketersediaan hara — dan mengapa satu pH tidak cocok untuk semua tanaman.',
    },
    intro: {
      en: 'Soil pH measures how acidic or alkaline soil water is on a scale from 0 to 14. Even if nutrients are physically present in the soil, extreme pH can reduce how easily roots absorb them.',
      id: 'pH tanah mengukur keasaman atau kebasaan larutan tanah pada skala 0–14. Meski hara ada di tanah, pH ekstrem dapat menghambat penyerapan oleh akar.',
    },
    sections: [
      {
        heading: { en: 'No single universal target', id: 'Tidak ada satu angka ideal tunggal' },
        body: {
          en: 'Many common vegetables grow comfortably around pH 6.0–7.0, while some crops tolerate slightly more acidic soil (for example, eggplant around 5.5–6.8). Always match pH against the target crop.',
          id: 'Banyak sayuran tumbuh nyaman di kisaran pH 6,0–7,0, namun sebagian tanaman toleran sedikit lebih asam. Selalu sesuaikan pH dengan jenis tanaman.',
        },
      },
      {
        heading: { en: 'Test before amending', id: 'Uji sebelum menambah pembenah pH' },
        body: {
          en: 'Do not add lime or sulfur blindly. Reliable adjustment requires a verified pH measurement and awareness of soil texture and buffering capacity.',
          id: 'Jangan menambahkan kapur atau belerang tanpa dasar. Penyesuaian yang aman memerlukan hasil uji pH terpercaya serta informasi tekstur tanah.',
        },
      },
    ],
    practicalExamples: {
      en: ['If two strips disagree wildly, retest using distilled water or seek an extension lab reading.'],
      id: ['Jika dua strip uji menunjukkan hasil jauh berbeda, ulangi dengan air bersih/suling atau uji di penyuluhan pertanian.'],
    },
    commonMistakes: {
      en: ['Guessing pH from leaf color or a smartphone photo.', 'Adding lime to every garden bed automatically.'],
      id: ['Menebak pH dari warna daun atau foto ponsel.', 'Menambahkan kapur ke semua bedeng secara otomatis.'],
    },
    keyTakeaways: {
      en: ['pH strongly affects nutrient availability.', 'pH alone does not explain drainage, compaction, or watering problems.'],
      id: ['pH memengaruhi ketersediaan hara.', 'pH saja tidak menjelaskan masalah drainase, pemadatan, atau penyiraman.'],
    },
    glossary: [{ term: 'Buffering capacity', definition: { en: 'Soil’s resistance to sudden pH shifts, typically higher in clay and organic-matter-rich soils.', id: 'Ketahanan tanah terhadap perubahan pH mendadak, biasanya lebih tinggi pada tanah liat dan kaya bahan organik.' } }],
    relatedSlugs: ['what-is-soil-health', 'why-soil-testing-matters'],
    referenceNote: 'General agronomic education; verify local crop recommendations.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'soil-fertility-vs-soil-health',
    category: 'soil_basics',
    readingMinutes: 4,
    title: { en: 'Soil fertility vs. soil health', id: 'Kesuburan tanah vs. kesehatan tanah' },
    summary: {
      en: 'Why nutrient-rich soil can still fail plants if physical structure and water balance are poor.',
      id: 'Mengapa tanah kaya hara tetap bisa membuat tanaman gagal bila struktur fisik dan keseimbangan air buruk.',
    },
    intro: {
      en: 'Soil fertility mainly refers to the soil’s capacity to supply essential nutrients. Soil health is broader: it asks whether the soil can sustain roots, water, air, and biological resilience over time.',
      id: 'Kesuburan tanah terutama mengacu pada kemampuan tanah menyediakan hara. Kesehatan tanah lebih luas: mencakup daya dukung akar, air, udara, dan ketahanan biologis jangka panjang.',
    },
    sections: [
      {
        heading: { en: 'Fertile yet stressed', id: 'Subur namun tetap stres' },
        body: {
          en: 'A potted tomato heavily fertilized with NPK can still wilt and die if drainage holes are blocked. Nutrients cannot compensate for suffocated roots.',
          id: 'Tomat pot yang banyak dipupuk NPK tetap bisa layu jika lubang drainase tersumbat. Hara tidak bisa menggantikan oksigen akar.',
        },
      },
    ],
    practicalExamples: {
      en: ['Adding compost improves both water-holding capacity and gradual nutrient cycling, supporting long-term soil health.'],
      id: ['Penambahan kompos memperbaiki kemampuan menahan air sekaligus siklus hara bertahap.'],
    },
    commonMistakes: {
      en: ['Equating higher fertilizer doses with healthier soil.'],
      id: ['Menyamakan dosis pupuk tinggi dengan tanah sehat.'],
    },
    keyTakeaways: {
      en: ['Fertility is one piece of soil health, not the whole picture.'],
      id: ['Kesuburan hanyalah satu bagian dari kesehatan tanah.'],
    },
    glossary: [{ term: 'Soil fertility', definition: { en: 'Ability of soil to supply nutrients needed by plants in available forms.', id: 'Kemampuan tanah menyediakan hara yang dibutuhkan tanaman dalam bentuk tersedia.' } }],
    relatedSlugs: ['what-is-soil-health', 'why-organic-matter-matters'],
    referenceNote: 'Conceptual distinction based on FAO and NRCS educational materials.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'understanding-npk',
    category: 'nutrients',
    readingMinutes: 5,
    title: { en: 'Understanding nitrogen, phosphorus, and potassium (NPK)', id: 'Memahami nitrogen, fosfor, dan kalium (NPK)' },
    summary: {
      en: 'What N, P, and K do in plants and why lab testing matters before adjusting them.',
      id: 'Fungsi N, P, dan K pada tanaman serta pentingnya uji tanah sebelum menyesuaikannya.',
    },
    intro: {
      en: 'Nitrogen (N), phosphorus (P), and potassium (K) are primary macronutrients used in larger amounts than micronutrients, yet they work alongside calcium, magnesium, sulfur, water, and oxygen.',
      id: 'Nitrogen (N), fosfor (P), dan kalium (K) adalah hara makro primer, namun tetap bekerja bersama kalsium, magnesium, sulfur, air, dan oksigen.',
    },
    sections: [
      {
        heading: { en: 'Primary roles', id: 'Peran utama' },
        body: {
          en: 'Nitrogen supports leafy growth and chlorophyll. Phosphorus aids root establishment, energy transfer, and flowering. Potassium assists water regulation and fruit quality.',
          id: 'Nitrogen mendukung daun dan klorofil. Fosfor membantu akar, energi, dan pembungaan. Kalium membantu regulasi air dan kualitas buah.',
        },
      },
      {
        heading: { en: 'More is not always better', id: 'Lebih banyak tidak selalu lebih baik' },
        body: {
          en: 'Excess nitrogen can produce tall leafy plants with few fruits, attract sap-sucking pests, and increase salt stress or nutrient runoff.',
          id: 'Kelebihan nitrogen dapat memicu daun rimbun namun sedikit buah, menarik hama, dan meningkatkan risiko salinitas atau pencucian hara.',
        },
      },
    ],
    practicalExamples: {
      en: ['Green beans given heavy nitrogen fertilizer often grow vines instead of pods.'],
      id: ['Buncis yang diberi pupuk N berlebih sering tumbuh daun lebat dengan sedikit polong.'],
    },
    commonMistakes: {
      en: ['Trusting apps that claim to read exact NPK ppm from a photo of soil or leaves.'],
      id: ['Mempercayai aplikasi yang mengklaim dapat membaca NPK akurat dari foto tanah atau daun.'],
    },
    keyTakeaways: {
      en: ['Balance matters more than maximum doses.', 'Photos cannot measure NPK concentrations.'],
      id: ['Keseimbangan lebih penting daripada dosis maksimal.', 'Foto tidak dapat mengukur konsentrasi NPK.'],
    },
    glossary: [{ term: 'Macronutrient', definition: { en: 'Plant nutrient needed in relatively larger quantities (N, P, K, Ca, Mg, S).', id: 'Unsur hara yang dibutuhkan tanaman dalam jumlah relatif lebih besar.' } }],
    relatedSlugs: ['yellow-leaves-not-always-nitrogen', 'why-soil-testing-matters'],
    referenceNote: 'General plant nutrition reference.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'yellow-leaves-not-always-nitrogen',
    category: 'plant_problems',
    readingMinutes: 5,
    title: { en: 'Why yellow leaves do not always mean nitrogen deficiency', id: 'Mengapa daun kuning tidak selalu kekurangan nitrogen' },
    summary: {
      en: 'Multiple physical, chemical, and biological stresses look almost identical on plant foliage.',
      id: 'Berbagai stres fisik, kimia, dan biologis dapat menimbulkan gejala daun yang mirip.',
    },
    intro: {
      en: 'Yellowing (chlorosis) is a general stress signal, not a specific barcode for one nutrient. Before reaching for nitrogen fertilizer, run through a quick checklist.',
      id: 'Daun menguning (klorosis) adalah sinyal stres umum, bukan penanda tunggal satu hara. Sebelum memberi pupuk nitrogen, lakukan pemeriksaan singkat.',
    },
    sections: [
      {
        heading: { en: 'Common non-nitrogen causes', id: 'Penyebab umum selain nitrogen' },
        body: {
          en: 'Waterlogged roots, severe compaction, root damage, unsuitable pH locking out iron or magnesium, insufficient sunlight, pests under leaves, and natural aging of the oldest bottom leaves can all cause yellowing.',
          id: 'Akar tergenang, pemadatan berat, kerusakan akar, pH tidak sesuai, kurang cahaya, hama di bawah daun, serta penuaan alami daun terbawah semuanya bisa menyebabkan warna kuning.',
        },
      },
    ],
    practicalExamples: {
      en: ['Two yellow tomato leaves at the very bottom with healthy green new growth at the top may simply be aging or shaded lower foliage.'],
      id: ['Dua daun tomat terbawah yang menguning dengan pucuk baru hijau sehat sering kali hanya penuaan alami atau kurang cahaya.'],
    },
    commonMistakes: {
      en: ['Pouring more urea or liquid NPK on an already soggy pot.'],
      id: ['Menambahkan urea atau pupuk cair ke pot yang sudah tergenang.'],
    },
    keyTakeaways: {
      en: ['Always check moisture, drainage, light, and pests before assuming nutrient deficiency.'],
      id: ['Selalu periksa kelembapan, drainase, cahaya, dan hama sebelum menyimpulkan kekurangan hara.'],
    },
    glossary: [{ term: 'Chlorosis', definition: { en: 'Yellowing of green leaf tissue caused by reduced chlorophyll production.', id: 'Penguningan jaringan daun akibat berkurangnya klorofil.' } }],
    relatedSlugs: ['overwatering-damages-roots', 'identify-drainage-problems'],
    referenceNote: 'Standard diagnostic principle in extension gardening guides.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'identify-drainage-problems',
    category: 'moisture_drainage',
    readingMinutes: 4,
    title: { en: 'How to identify possible drainage problems', id: 'Cara mengenali potensi masalah drainase' },
    summary: {
      en: 'Simple backyard tests to spot slow infiltration and perched water layers.',
      id: 'Uji sederhana di pekarangan untuk mendeteksi aliran air lambat dan lapisan tergenang.',
    },
    intro: {
      en: 'Good drainage removes excess water while keeping thin films of moisture and air pockets around roots.',
      id: 'Drainase yang baik membuang kelebihan air sambil mempertahankan kelembapan dan kantong udara di sekitar akar.',
    },
    sections: [
      {
        heading: { en: 'Simple observation check', id: 'Pemeriksaan observasi sederhana' },
        body: {
          en: 'Notice whether water pools on the bed after normal watering or rain, whether containers sit in full saucers, or whether soil stays shiny-wet and smells sour days later.',
          id: 'Perhatikan apakah air menggenang setelah disiram/hujan, apakah tatakan pot penuh air, atau apakah tanah tetap becek dan berbau asam berhari-hari kemudian.',
        },
      },
    ],
    practicalExamples: {
      en: ['In a small hole filled with water, slow drainage over many hours suggests compacted clay or a shallow hard layer.'],
      id: ['Pada lubang kecil yang diisi air, air yang sangat lambat meresap menunjukkan tanah liat padat atau lapisan keras dangkal.'],
    },
    commonMistakes: {
      en: ['Putting a layer of gravel at the bottom of a pot expecting better drainage (it can actually raise the saturated zone).'],
      id: ['Menaruh lapisan kerikil di dasar pot dengan harapan drainase lebih baik (sering kali malah menaikkan zona jenuh air).'],
    },
    keyTakeaways: {
      en: ['Open drainage holes and raised beds often solve chronic wetness faster than fertilizer changes.'],
      id: ['Lubang drainase terbuka dan bedeng tinggi sering lebih efektif daripada mengganti pupuk.'],
    },
    glossary: [{ term: 'Infiltration', definition: { en: 'The speed at which water enters the soil surface.', id: 'Kecepatan air masuk ke permukaan tanah.' } }],
    relatedSlugs: ['overwatering-damages-roots', 'what-is-soil-compaction'],
    referenceNote: 'General home-garden soil physics guidance.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'overwatering-damages-roots',
    category: 'moisture_drainage',
    readingMinutes: 4,
    title: { en: 'Why overwatering can damage roots', id: 'Mengapa penyiraman berlebih bisa merusak akar' },
    summary: {
      en: 'Roots breathe oxygen just like leaves — and why wilting can happen in wet soil.',
      id: 'Akar membutuhkan oksigen — dan mengapa tanaman bisa layu di tanah yang basah.',
    },
    intro: {
      en: 'It feels counterintuitive, but a wilting plant in soaked soil is suffocating, not thirsty. Once roots lose oxygen and rot, they can no longer pump water up to the leaves.',
      id: 'Terdengar mengejutkan, namun tanaman layu di tanah becek sebenarnya kekurangan oksigen, bukan kehausan. Akar yang rusak tidak mampu memompa air ke daun.',
    },
    sections: [
      {
        heading: { en: 'Check depth, not just surface', id: 'Periksa kedalaman, bukan hanya permukaan' },
        body: {
          en: 'Always push a finger 3–5 cm into the soil before watering. Dry surface crust can hide wet soil underneath.',
          id: 'Selalu cek tanah sedalam 3–5 cm sebelum menyiram. Permukaan kering bisa menyembunyikan tanah basah di bawahnya.',
        },
      },
    ],
    practicalExamples: {
      en: ['Reduce watering frequency and empty pot saucers if root-zone soil still clumps wet in your hand.'],
      id: ['Kurangi frekuensi siram dan kosongkan tatakan pot bila tanah masih becek saat digenggam.'],
    },
    commonMistakes: {
      en: ['Watering on a rigid daily calendar regardless of rain, shade, or soil feel.'],
      id: ['Menyiram sesuai jadwal harian kaku tanpa memperhatikan hujan, naungan, atau kelembapan tanah.'],
    },
    keyTakeaways: {
      en: ['Check root-zone wetness before assuming a wilting plant needs more water.'],
      id: ['Periksa kelembapan akar sebelum menganggap tanaman layu butuh air tambahan.'],
    },
    glossary: [{ term: 'Aeration', definition: { en: 'Movement of oxygen and carbon dioxide through soil pores.', id: 'Pertukaran oksigen dan karbon dioksida melalui pori-pori tanah.' } }],
    relatedSlugs: ['identify-drainage-problems', 'yellow-leaves-not-always-nitrogen'],
    referenceNote: 'General horticulture guidance.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'sandy-silty-clay-soils',
    category: 'texture_structure',
    readingMinutes: 5,
    title: { en: 'Understanding sandy, silty, and clay soils', id: 'Memahami tanah berpasir, berdebu, dan liat' },
    summary: {
      en: 'How particle size shapes watering, drainage, root growth, and nutrient holding.',
      id: 'Bagaimana ukuran partikel memengaruhi penyiraman, drainase, akar, dan penyimpanan hara.',
    },
    intro: {
      en: 'Soil texture describes the mix of sand (largest), silt (medium), and clay (smallest) mineral particles. Texture changes slowly, while soil structure can improve over time with organic matter.',
      id: 'Tekstur tanah menggambarkan campuran partikel pasir (besar), debu (sedang), dan liat (halus). Tekstur sulit berubah, sedangkan struktur dapat membaik dengan bahan organik.',
    },
    sections: [
      {
        heading: { en: 'Practical differences', id: 'Perbedaan praktis' },
        body: {
          en: 'Sandy soils drain fast and warm quickly but lose water and mobile nutrients easily. Clay soils hold water and nutrients well but drain slowly and compact under traffic. Loams balance both traits.',
          id: 'Tanah berpasir cepat mengalirkan air namun mudah kering dan kehilangan hara. Tanah liat menahan air dan hara tetapi rentan padat. Tanah lempung menyeimbangkan keduanya.',
        },
      },
    ],
    practicalExamples: {
      en: ['Squeeze slightly moist soil: gritty and crumbly suggests sandy; sticky ribbon suggests higher clay content.'],
      id: ['Remas tanah sedikit lembap: terasa kasar dan mudah buyar menandakan pasir; lengket membentuk pita menandakan liat lebih tinggi.'],
    },
    commonMistakes: {
      en: ['Adding small amounts of sand to heavy clay (which can harden like weak concrete if mixed poorly). Organic matter is generally safer.'],
      id: ['Menambahkan sedikit pasir ke liat berat (dapat mengeras). Bahan organik biasanya jauh lebih aman.'],
    },
    keyTakeaways: {
      en: ['Know your texture before copying someone else’s watering schedule.'],
      id: ['Kenali tekstur tanah sebelum meniru jadwal penyiraman kebun lain.'],
    },
    glossary: [{ term: 'Loam', definition: { en: 'Balanced mixture of sand, silt, and clay suitable for many garden crops.', id: 'Campuran seimbang pasir, debu, dan liat yang cocok untuk banyak sayuran.' } }],
    relatedSlugs: ['what-is-soil-compaction', 'why-organic-matter-matters'],
    referenceNote: 'General USDA/FAO soil texture basics.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'what-is-soil-compaction',
    category: 'compaction',
    readingMinutes: 4,
    title: { en: 'What is soil compaction?', id: 'Apa itu pemadatan tanah?' },
    summary: {
      en: 'Why squeezed soil pores block roots, oxygen, and rainwater infiltration.',
      id: 'Mengapa pori tanah yang terjepit menghambat akar, oksigen, dan resapan air hujan.',
    },
    intro: {
      en: 'Compaction happens when soil particles are pressed tightly together, reducing pore space for air, water, and expanding roots.',
      id: 'Pemadatan terjadi saat partikel tanah tertekan rapat sehingga ruang pori bagi udara, air, dan akar menyempit.',
    },
    sections: [
      {
        heading: { en: 'How to reduce compaction gently', id: 'Cara mengurangi pemadatan dengan aman' },
        body: {
          en: 'Avoid walking on wet garden beds, add finished compost over time, mulch bare soil against heavy rain impact, and use raised beds where subsoil stays hard.',
          id: 'Hindari menginjak bedeng basah, tambahkan kompos matang, gunakan mulsa agar hujan deras tidak memadatkan permukaan, dan pertimbangkan bedeng tinggi.',
        },
      },
    ],
    practicalExamples: {
      en: ['A simple stick-push test helps compare looseness in struggling beds vs. healthy beds.'],
      id: ['Uji tusuk kayu sederhana membantu membandingkan kegemburan antar bedeng.'],
    },
    commonMistakes: {
      en: ['Tilling clay soil when soaking wet, which smears pores shut.'],
      id: ['Mencangkul tanah liat saat sangat basah karena justru memperburuk pemadatan.'],
    },
    keyTakeaways: {
      en: ['Compaction can imitate nutrient deficiency by restricting root volume.'],
      id: ['Pemadatan dapat menyerupai kekurangan hara akibat ruang akar terbatas.'],
    },
    glossary: [{ term: 'Hardpan', definition: { en: 'A dense layer below the soil surface resistant to roots and water.', id: 'Lapisan padat di bawah permukaan tanah yang sulit ditembus akar dan air.' } }],
    relatedSlugs: ['sandy-silty-clay-soils', 'identify-drainage-problems'],
    referenceNote: 'General physical soil health reference.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'why-organic-matter-matters',
    category: 'organic_matter',
    readingMinutes: 4,
    title: { en: 'Why organic matter and compost matter', id: 'Mengapa bahan organik dan kompos penting' },
    summary: {
      en: 'How decomposed plant material supports structure, moisture buffering, and slow nutrient cycling.',
      id: 'Bagaimana bahan organik terurai mendukung struktur, daya simpan air, dan siklus hara bertahap.',
    },
    intro: {
      en: 'Even a few percent of well-decomposed organic matter dramatically improves how backyard soils feel, drain, and hold moisture.',
      id: 'Persentase kecil bahan organik matang sudah sangat membantu rasa gembur, drainase, dan daya simpan air tanah pekarangan.',
    },
    sections: [
      {
        heading: { en: 'Finished compost vs. fresh scraps', id: 'Kompos matang vs. sisa segar' },
        body: {
          en: 'Use fully composted, crumbly material around vegetables. Burying large amounts of fresh waste directly beside seedlings can tie up nitrogen temporarily or attract pests.',
          id: 'Gunakan kompos yang sudah matang dan remah di sekitar sayuran. Sisa segar langsung di dekat bibit dapat mengikat nitrogen sementara atau menarik hama.',
        },
      },
    ],
    practicalExamples: {
      en: ['Top-dress vegetable beds with 2–3 cm of mature compost before planting new seedlings.'],
      id: ['Taburkan lapisan tipis kompos matang 2–3 cm sebelum menanam bibit baru.'],
    },
    commonMistakes: {
      en: ['Treating visible earthworms or compost as a complete biological lab test.'],
      id: ['Menganggap adanya cacing tanah atau kompos sebagai uji biologis laboratorium lengkap.'],
    },
    keyTakeaways: {
      en: ['Organic matter improves physical structure and water buffering over time.'],
      id: ['Bahan organik memperbaiki struktur fisik dan kestabilan air secara bertahap.'],
    },
    glossary: [{ term: 'Soil organic matter', definition: { en: 'Plant, animal, and microbial residues in varying stages of decomposition.', id: 'Sisa tumbuhan, hewan, dan mikroba dalam berbagai tahap pelapukan.' } }],
    relatedSlugs: ['what-is-soil-health', 'sustainable-soil-management'],
    referenceNote: 'General composting and soil health principle.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'what-is-soil-salinity',
    category: 'salinity',
    readingMinutes: 4,
    title: { en: 'What is soil salinity?', id: 'Apa itu salinitas tanah?' },
    summary: {
      en: 'Why excess dissolved salts stress roots — even from too much fertilizer.',
      id: 'Mengapa kelebihan garam terlarut menekan akar — termasuk akibat pupuk berlebih.',
    },
    intro: {
      en: 'Salinity refers to dissolved mineral salts in soil water. High salinity creates osmotic stress, making it harder for plants to absorb water even when soil is moist.',
      id: 'Salinitas mengacu pada kadar garam mineral terlarut dalam air tanah. Kadar tinggi membuat akar sulit menyerap air meski tanah terasa lembap.',
    },
    sections: [
      {
        heading: { en: 'Sources in small gardens', id: 'Sumber di kebun rumah' },
        body: {
          en: 'In containers and small beds, salt buildup often comes from repeated concentrated fertilizer use without leaching, or from brackish irrigation water.',
          id: 'Pada pot dan bedeng kecil, penumpukan garam sering berasal dari pemupukan pekat berulang tanpa pencucian atau air siram payau.',
        },
      },
    ],
    practicalExamples: {
      en: ['White crust along a clay pot rim can be a clue to check EC/salinity and review fertilizer doses.'],
      id: ['Kerak putih pada bibir pot bisa menjadi petunjuk untuk meninjau EC/salinitas dan dosis pupuk.'],
    },
    commonMistakes: {
      en: ['Trying to measure exact salinity from a photo instead of a calibrated EC meter or lab test.'],
      id: ['Mengira salinitas tepat dapat diukur dari foto tanpa alat EC terkalibrasi atau uji lab.'],
    },
    keyTakeaways: {
      en: ['Stop adding fertilizer if salt burn or high EC is suspected.'],
      id: ['Hentikan pemupukan sementara jika diduga stres garam atau EC tinggi.'],
    },
    glossary: [{ term: 'Electrical Conductivity (EC)', definition: { en: 'Measurement of how easily soil water conducts electricity, reflecting dissolved salt content.', id: 'Pengukuran daya hantar listrik larutan tanah yang mencerminkan kadar garam terlarut.' } }],
    relatedSlugs: ['responsible-fertilizer-use', 'home-soil-test-limits'],
    referenceNote: 'General salinity reference; crop thresholds vary.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'why-soil-testing-matters',
    category: 'soil_testing',
    readingMinutes: 4,
    title: { en: 'Why soil testing matters before fertilizer application', id: 'Mengapa uji tanah penting sebelum memupuk' },
    summary: {
      en: 'Avoid wasting money or harming soil balance by verifying what is actually missing first.',
      id: 'Hindari pemborosan dan kerusakan keseimbangan tanah dengan memverifikasi kebutuhan terlebih dulu.',
    },
    intro: {
      en: 'Applying fertilizer without understanding soil conditions is like taking medicine without knowing the illness.',
      id: 'Memupuk tanpa memahami kondisi tanah seperti meminum obat tanpa mengetahui penyebab keluhan.',
    },
    sections: [
      {
        heading: { en: 'Step-by-step approach for resource-limited growers', id: 'Langkah bertahap bagi penanam dengan akses terbatas' },
        body: {
          en: 'When formal soil labs are hard to reach (as in many rural towns), begin by ruling out watering, drainage, compaction, and sunlight problems before spending money on synthetic inputs.',
          id: 'Saat laboratorium tanah sulit dijangkau, mulailah dengan memastikan tidak ada masalah siram, drainase, pemadatan, dan cahaya sebelum membeli pupuk kimia.',
        },
      },
    ],
    practicalExamples: {
      en: ['Collect samples from multiple spots across one bed at root depth for a representative lab reading.'],
      id: ['Ambil contoh dari beberapa titik di kedalaman akar agar hasil uji lebih mewakili.'],
    },
    commonMistakes: {
      en: ['Comparing test results from different extraction methods without noting the method.'],
      id: ['Membandingkan angka uji dari metode berbeda tanpa mencatat metodenya.'],
    },
    keyTakeaways: {
      en: ['Test when feasible; observe carefully when testing is unavailable.'],
      id: ['Uji bila memungkinkan; amati dengan teliti bila uji belum tersedia.'],
    },
    glossary: [{ term: 'Representative sample', definition: { en: 'A mixed soil sample drawn from several spots in a uniform planting area.', id: 'Sampel gabungan dari beberapa titik dalam satu area tanam serupa.' } }],
    relatedSlugs: ['home-soil-test-limits', 'responsible-fertilizer-use'],
    referenceNote: 'General soil testing best practice.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'start-backyard-vegetable-garden',
    category: 'beginner_gardening',
    readingMinutes: 5,
    title: { en: 'How to start a backyard vegetable garden', id: 'Cara memulai kebun sayur pekarangan' },
    summary: {
      en: 'A calm, beginner-friendly path starting small with observation and easy crops.',
      id: 'Langkah ramah pemula dimulai dari area kecil, observasi, dan tanaman mudah.',
    },
    intro: {
      en: 'You do not need expensive sensors or a large field to begin growing food at home. Start with one small bed or a few containers with drainage holes.',
      id: 'Anda tidak memerlukan sensor mahal atau lahan luas untuk mulai menanam di rumah. Mulailah dari satu bedeng kecil atau beberapa pot berdrainase.',
    },
    sections: [
      {
        heading: { en: 'Four calm first steps', id: 'Empat langkah awal yang sederhana' },
        body: {
          en: '1) Track sunlight in your chosen spot. 2) Prepare loose, draining soil with mature compost. 3) Choose resilient beginner crops like mustard greens, lettuce, radish, basil, or green beans. 4) Record observations weekly.',
          id: '1) Amati durasi sinar matahari. 2) Siapkan tanah gembur berdrainase dengan kompos matang. 3) Pilih tanaman mudah seperti sawi, selada, lobak, kemangi, atau buncis. 4) Catat perkembangan mingguan.',
        },
      },
    ],
    practicalExamples: {
      en: ['Start with 3–4 containers instead of digging up an entire yard on day one.'],
      id: ['Mulai dari 3–4 pot daripada langsung membuka seluruh pekarangan di hari pertama.'],
    },
    commonMistakes: {
      en: ['Planting sun-loving tomatoes or chili in deep shade beside a wall.'],
      id: ['Menanam tomat atau cabai di sisi tembok yang sangat teduh.'],
    },
    keyTakeaways: {
      en: ['Start small, watch closely, and learn from each planting cycle.'],
      id: ['Mulai kecil, amati cermat, dan belajar dari tiap siklus tanam.'],
    },
    glossary: [{ term: 'Mulch', definition: { en: 'Protective organic cover (dry leaves, straw) over soil surface to reduce evaporation and erosion.', id: 'Penutup organik (daun kering, jerami) di permukaan tanah untuk kurangi penguapan dan erosi.' } }],
    relatedSlugs: ['common-beginner-mistakes', 'what-is-soil-health'],
    referenceNote: 'Beginner gardening educational guide.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'common-beginner-mistakes',
    category: 'beginner_gardening',
    readingMinutes: 4,
    title: { en: 'Common mistakes made by beginner gardeners', id: 'Kesalahan umum penanam pemula' },
    summary: {
      en: 'Simple pitfalls around watering, spacing, drainage, and fertilizer — and how to avoid them.',
      id: 'Jebakan umum terkait penyiraman, jarak tanam, drainase, dan pupuk — serta cara menghindarinya.',
    },
    intro: {
      en: 'Every gardener loses a few plants while learning. Knowing the most common root-zone mistakes shortens trial and error.',
      id: 'Setiap penanam pasti pernah gagal saat belajar. Mengenali kesalahan zona akar yang paling umum membantu mengurangi coba-coba.',
    },
    sections: [
      {
        heading: { en: 'Top 4 pitfalls', id: '4 jebakan utama' },
        body: {
          en: 'Overwatering without checking root depth, ignoring container drainage holes, crowding seedlings too tightly, and treating every problem with more fertilizer.',
          id: 'Menyiram berlebih tanpa cek kedalaman akar, mengabaikan lubang drainase pot, menanam terlalu rapat, dan menanggapi semua masalah dengan tambahan pupuk.',
        },
      },
    ],
    practicalExamples: {
      en: ['Keep a tiny log in SoilSense AI when you change watering or move a pot so you can see what actually helped.'],
      id: ['Simpan catatan singkat di SoilSense AI saat mengubah jadwal siram atau memindahkan pot.'],
    },
    commonMistakes: {
      en: ['Changing five things at once, making it impossible to know what solved the issue.'],
      id: ['Mengubah lima hal sekaligus sehingga sulit mengetahui apa yang benar-benar membantu.'],
    },
    keyTakeaways: {
      en: ['Change one variable at a time and observe for 5–7 days.'],
      id: ['Ubah satu hal tiap kali dan amati selama 5–7 hari.'],
    },
    glossary: [],
    relatedSlugs: ['start-backyard-vegetable-garden', 'overwatering-damages-roots'],
    referenceNote: 'Practical extension gardening observations.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'observe-plant-symptoms',
    category: 'plant_problems',
    readingMinutes: 4,
    title: { en: 'How to observe plant symptoms carefully', id: 'Cara mengamati gejala tanaman dengan teliti' },
    summary: {
      en: 'Where symptoms appear (old vs. new leaves) and soil context matter as much as leaf color.',
      id: 'Lokasi munculnya gejala (daun tua vs. muda) dan konteks tanah sama pentingnya dengan warna daun.',
    },
    intro: {
      en: 'Good observation turns vague worry ("my plant looks sad") into structured clues you can compare over time or share with an agricultural advisor.',
      id: 'Observasi yang baik mengubah kekhawatiran umum menjadi petunjuk terstruktur yang dapat dibandingkan atau dikonsultasikan ke penyuluh.',
    },
    sections: [
      {
        heading: { en: 'Five useful questions', id: 'Lima pertanyaan berguna' },
        body: {
          en: '1) Which leaves are affected (old lower vs. new top)? 2) Is the issue on one plant or the whole bed? 3) What does soil feel like 5 cm deep? 4) Did weather change recently? 5) Anything visible under the leaves?',
          id: '1) Daun mana yang terdampak (bawah tua vs. pucuk baru)? 2) Satu tanaman atau semua bedeng? 3) Bagaimana rasa tanah sedalam 5 cm? 4) Apakah cuaca berubah? 5) Apakah ada tanda di bawah daun?',
        },
      },
    ],
    practicalExamples: {
      en: ['Take a dated note when yellowing begins so you can see whether it stays stable or spreads upward.'],
      id: ['Catat tanggal saat daun mulai menguning untuk melihat apakah meluas ke atas atau tidak.'],
    },
    commonMistakes: {
      en: ['Looking only at leaves and forgetting soil moisture, roots, and light.'],
      id: ['Hanya melihat daun dan melupakan kelembapan tanah, akar, dan cahaya.'],
    },
    keyTakeaways: {
      en: ['Pattern + soil context beats guessing from a single leaf photo.'],
      id: ['Pola gejala + konteks tanah jauh lebih berguna dibanding menebak dari satu foto daun.'],
    },
    glossary: [],
    relatedSlugs: ['yellow-leaves-not-always-nitrogen', 'data-limitations-digital-agriculture'],
    referenceNote: 'General diagnostic observation method.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'sustainable-soil-management',
    category: 'sustainable_farming',
    readingMinutes: 4,
    title: { en: 'Sustainable soil management basics', id: 'Dasar pengelolaan tanah berkelanjutan' },
    summary: {
      en: 'Simple practices that protect soil structure, moisture, and long-term productivity.',
      id: 'Praktik sederhana yang melindungi struktur tanah, kelembapan, dan produktivitas jangka panjang.',
    },
    intro: {
      en: 'Sustainable growing builds soil resilience year after year rather than pushing short-term yield at the expense of soil structure.',
      id: 'Pertanian berkelanjutan membangun ketahanan tanah dari tahun ke tahun, bukan hanya mengejar hasil sesaat.',
    },
    sections: [
      {
        heading: { en: 'Core habits', id: 'Kebiasaan inti' },
        body: {
          en: 'Keep soil covered with mulch, minimize unnecessary digging/compaction, rotate crop families across seasons, recycle clean plant residues as compost, and match inputs to actual evidence.',
          id: 'Tutup tanah dengan mulsa, kurangi pengolahan berlebih, rotasi keluarga tanaman, komposkan sisa tanaman sehat, dan gunakan input sesuai bukti nyata.',
        },
      },
    ],
    practicalExamples: {
      en: ['Follow a fruiting crop (like tomato) with a leafy green or legume the next cycle.'],
      id: ['Setelah tanaman buah (seperti tomat), tanam sayuran daun atau polong di siklus berikutnya.'],
    },
    commonMistakes: {
      en: ['Leaving soil bare between planting seasons under heavy tropical rain.'],
      id: ['Membiarkan tanah gundul di antara musim tanam saat hujan deras.'],
    },
    keyTakeaways: {
      en: ['Small protective habits compound into healthier beds over time.'],
      id: ['Kebiasaan perlindungan kecil memberikan hasil besar dari waktu ke waktu.'],
    },
    glossary: [{ term: 'Crop rotation', definition: { en: 'Alternating different plant families across seasons in the same bed.', id: 'Pergantian keluarga tanaman berbeda di bedeng yang sama antar musim.' } }],
    relatedSlugs: ['why-organic-matter-matters', 'what-is-soil-health'],
    referenceNote: 'Consistent with FAO/NRCS conservation principles.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'home-soil-test-limits',
    category: 'soil_testing',
    readingMinutes: 4,
    title: { en: 'What a home soil test can and cannot tell you', id: 'Apa yang bisa dan tidak bisa diungkap kit uji tanah rumahan' },
    summary: {
      en: 'Honest expectations for test strips, handheld meters, and lab analyses.',
      id: 'Ekspektasi jujur untuk strip uji, alat ukur genggam, dan analisis laboratorium.',
    },
    intro: {
      en: 'Home kits are great learning tools for ballpark checks, but they are not equivalent to accredited laboratory analysis.',
      id: 'Kit uji rumahan sangat baik untuk belajar dan perkiraan awal, namun tidak setara dengan analisis laboratorium terakreditasi.',
    },
    sections: [
      {
        heading: { en: 'Comparing methods honestly', id: 'Membandingkan metode secara jujur' },
        body: {
          en: 'Color strips give rough pH bands. Low-cost prong meters can be sensitive to moisture and contact. Accredited labs use calibrated extractions for reliable NPK, pH, EC, CEC, and organic matter.',
          id: 'Strip warna memberi kisaran kasar pH. Alat tusuk murah sensitif terhadap kelembapan. Lab terakreditasi menggunakan metode terkalibrasi untuk NPK, pH, EC, KTK, dan bahan organik.',
        },
      },
    ],
    practicalExamples: {
      en: ['Always tag the measurement method in SoilSense AI so later comparisons stay honest.'],
      id: ['Selalu catat metode pengukuran di SoilSense AI agar perbandingan berikutnya tetap akurat.'],
    },
    commonMistakes: {
      en: ['Mixing a home strip reading and a lab report on the same chart without a warning.'],
      id: ['Menyamakan hasil strip rumahan dan uji lab di grafik yang sama tanpa peringatan.'],
    },
    keyTakeaways: {
      en: ['Know the precision of your tool before making costly amendment decisions.'],
      id: ['Pahami ketelitian alat sebelum mengambil keputusan pembenahan tanah yang mahal.'],
    },
    glossary: [],
    relatedSlugs: ['why-soil-testing-matters', 'data-limitations-digital-agriculture'],
    referenceNote: 'General measurement-literacy guidance.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'data-limitations-digital-agriculture',
    category: 'soil_testing',
    readingMinutes: 4,
    title: { en: 'Understanding data limitations in digital agriculture', id: 'Memahami keterbatasan data dalam pertanian digital' },
    summary: {
      en: 'Why transparency, missing-data warnings, and human judgment remain essential in ag-tech.',
      id: 'Mengapa transparansi, peringatan data kurang, dan pertimbangan manusia tetap penting dalam ag-tech.',
    },
    intro: {
      en: 'Digital tools organize knowledge and spot patterns quickly — but they cannot invent soil measurements that were never taken.',
      id: 'Alat digital membantu merapikan pengetahuan dan mengenali pola — namun tidak dapat menciptakan hasil ukur tanah yang belum pernah dilakukan.',
    },
    sections: [
      {
        heading: { en: 'Responsible AI in agriculture', id: 'AI yang bertanggung jawab di pertanian' },
        body: {
          en: 'Any tool that outputs "95% confidence" from one blurry photo or prescribes exact fertilizer grams without lab data risks misleading growers. Always look for clear source badges and honest uncertainty.',
          id: 'Alat yang menampilkan "akurasi 95%" dari satu foto buram atau memberi dosis pupuk pasti tanpa data lab berisiko menyesatkan. Selalu periksa label sumber data dan keterbatasannya.',
        },
      },
    ],
    practicalExamples: {
      en: ['Use SoilSense AI’s Data Transparency Center to see what is rule-based, user-reported, or demo data.'],
      id: ['Gunakan Pusat Transparansi Data SoilSense AI untuk melihat mana yang berbasis aturan, laporan pengguna, atau data demo.'],
    },
    commonMistakes: {
      en: ['Treating demo simulations as real-world field validation.'],
      id: ['Memperlakukan simulasi demo sebagai bukti validasi lapangan nyata.'],
    },
    keyTakeaways: {
      en: ['Honest uncertainty is more trustworthy and safer than fake precision.'],
      id: ['Ketidakpastian yang jujur jauh lebih aman dan terpercaya dibanding presisi semu.'],
    },
    glossary: [],
    relatedSlugs: ['home-soil-test-limits', 'why-soil-testing-matters'],
    referenceNote: 'SoilSense AI prototype transparency documentation.',
    referenceStatus: 'pending_verification',
    lastUpdated: '2026-12-01',
  },
  {
    slug: 'responsible-fertilizer-use',
    category: 'fertilizer_use',
    readingMinutes: 4,
    title: { en: 'Responsible fertilizer use for small gardens', id: 'Penggunaan pupuk bertanggung jawab di kebun kecil' },
    summary: {
      en: 'Why starting with organic matter and verified needs protects roots, budgets, and water.',
      id: 'Mengapa memulai dari bahan organik dan kebutuhan terverifikasi melindungi akar, anggaran, dan air.',
    },
    intro: {
      en: 'Fertilizers supply nutrients, but applying them blindly can waste scarce household money, burn tender roots, and increase runoff.',
      id: 'Pupuk menyediakan hara, tetapi penggunaan tanpa dasar dapat memboroskan biaya, membakar akar muda, dan mencemari air.',
    },
    sections: [
      {
        heading: { en: 'Checklist before applying inputs', id: 'Daftar periksa sebelum memupuk' },
        body: {
          en: 'Confirm the issue is not watering, drainage, compaction, or shade. Prefer mature compost for general soil building, and consult local agricultural support or soil tests before heavy chemical inputs.',
          id: 'Pastikan masalah bukan penyiraman, drainase, pemadatan, atau naungan. Utamakan kompos matang untuk perbaikan umum, dan konsultasikan dengan penyuluh atau uji lab sebelum pupuk kimia dosis tinggi.',
        },
      },
    ],
    practicalExamples: {
      en: ['Never fertilize wilting, heat-stressed, or waterlogged plants hoping they recover faster.'],
      id: ['Jangan memupuk tanaman yang sedang layu, stres panas, atau tergenang air.'],
    },
    commonMistakes: {
      en: ['Applying "a bit extra just in case," which increases salinity risk.'],
      id: ['Menambahkan "sedikit ekstra untuk berjaga-jaga" yang justru memicu risiko salinitas.'],
    },
    keyTakeaways: {
      en: ['Right diagnosis comes before any fertilizer decision.'],
      id: ['Penilaian masalah yang tepat harus mendahului keputusan pemupukan.'],
    },
    glossary: [],
    relatedSlugs: ['what-is-soil-salinity', 'why-soil-testing-matters'],
    referenceNote: 'General responsible-input guidance.',
    referenceStatus: 'general_extension_knowledge',
    lastUpdated: '2026-12-01',
  },
]

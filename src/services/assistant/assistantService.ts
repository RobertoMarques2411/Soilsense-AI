import type { AssistantMessage, Garden, LanguageCode, SoilAssessment } from '@/domain/models'
import { generateId } from '@/lib/utils'

export interface AssistantContext {
  language: LanguageCode
  activeGarden?: Garden
  latestAssessment?: SoilAssessment
}

export interface AssistantProvider {
  readonly mode: 'demo_local' | 'live_ai'
  readonly label: string
  isAvailable(): boolean
  reply(question: string, context: AssistantContext): Promise<AssistantMessage>
}

export class DemoAssistantProvider implements AssistantProvider {
  readonly mode = 'demo_local' as const
  readonly label = 'Demo Assistant — Predefined educational responses'

  isAvailable(): boolean {
    return true
  }

  async reply(question: string, context: AssistantContext): Promise<AssistantMessage> {
    const q = question.toLowerCase()
    const isId = context.language === 'id'
    const gardenNote = context.activeGarden
      ? isId
        ? `\n\nKonteks kebun yang sedang dipilih: **${context.activeGarden.name}** (${context.activeGarden.isDemo ? 'Data Demo' : 'Data Lokal'}).`
        : `\n\nActive garden context: **${context.activeGarden.name}** (${context.activeGarden.isDemo ? 'Demo Data' : 'Local Data'}).`
      : ''

    const assessmentNote = context.latestAssessment
      ? isId
        ? ` Penilaian terakhir mencatat kelengkapan data ${context.latestAssessment.result.dataCompleteness}%` +
          (context.latestAssessment.result.overallScore !== null
            ? ` dan skor indikator awal ${context.latestAssessment.result.overallScore}/100.`
            : '.')
        : ` Latest assessment shows ${context.latestAssessment.result.dataCompleteness}% core data completeness` +
          (context.latestAssessment.result.overallScore !== null
            ? ` and a preliminary indicator score of ${context.latestAssessment.result.overallScore}/100.`
            : '.')
      : ''

    let content = ''
    let followUps: string[] = []
    let sources: string[] = ['SoilSense AI Local Educational Templates']

    if (/(photo|foto|camera|kamera|picture|gambar)/.test(q) && /(npk|ph|ec|salin|soil|tanah|test|ukur)/.test(q)) {
      content = isId
        ? 'Foto saja **tidak dapat** mengukur NPK, pH tanah, EC, KTK (CEC), karbon organik, salinitas pasti, atau aktivitas mikroba secara akurat. Foto hanya membantu dokumentasi visual (misalnya mencatat gejala daun dari waktu ke waktu). Untuk angka hara atau pH yang andal, gunakan alat terkalibrasi atau uji laboratorium tanah.'
        : 'A photograph alone **cannot** accurately measure NPK concentrations, soil pH, EC, CEC, organic carbon, exact salinity, or microbial activity. Photos are only useful for visual record-keeping over time. Reliable nutrient and pH values require calibrated instruments or laboratory soil analysis.'
      followUps = isId
        ? ['Apa bedanya kit uji rumahan dan uji lab?', 'Bagaimana mengamati kondisi akar?']
        : ['What can a home soil test tell me?', 'How do I check root-zone drainage?']
    } else if (/(yellow|kuning|chlorosis|klorosis)/.test(q)) {
      content = isId
        ? 'Daun menguning **tidak selalu** berarti kekurangan nitrogen! Beberapa penyebab lain yang sangat umum meliputi:\n- Tanah terlalu basah / drainase lambat (akar kekurangan oksigen)\n- Pemadatan tanah yang membatasi akar\n- pH tanah di luar kisaran tanaman sehingga hara terkunci\n- Kurang cahaya atau penuaan alami daun bawah\n- Serangan hama di bagian bawah daun\n\nLangkah aman: periksa kelembapan sedalam 5 cm dan drainase dulu sebelum menambahkan pupuk.' +
          gardenNote + assessmentNote
        : 'Yellow leaves do **not** automatically mean nitrogen deficiency! Other common plausible causes include:\n- Excess watering or slow drainage (root oxygen stress)\n- Soil compaction restricting roots\n- Unsuitable pH reducing nutrient availability\n- Insufficient sunlight or natural aging of lower leaves\n- Pests underneath the leaves\n\nSafe next step: check moisture 5 cm deep and drainage before adding fertilizer.' +
          gardenNote + assessmentNote
      followUps = isId
        ? ['Bagaimana cara cek drainase tanah?', 'Mengapa terlalu banyak air merusak akar?']
        : ['How do I identify poor drainage?', 'Why can overwatering cause wilting?']
      sources = ['SoilSense AI Learning Center — Why yellow leaves do not always mean nitrogen deficiency']
    } else if (/(wilt|layu|water|siram|drain|drainase|becek|genang)/.test(q)) {
      content = isId
        ? 'Tanaman layu **tidak selalu** membutuhkan lebih banyak air! Periksa tanah sedalam 3–5 cm terlebih dahulu:\n- Bila tanah **kering dan remah**, tanaman kemungkinan stres kekurangan air.\n- Bila tanah **becek atau tergenang**, akar mungkin kekurangan oksigen (overwatering / drainase buruk).\n\nJangan menambah pupuk pekat saat tanaman sedang layu.' +
          gardenNote
        : 'A wilting plant does **not** always need more water! Check soil 3–5 cm below the surface first:\n- If soil feels **dry**, moisture stress is plausible.\n- If soil feels **saturated or soggy**, roots may be short of oxygen (overwatering or poor drainage).\n\nAvoid applying concentrated fertilizer while plants are actively wilting.' +
          gardenNote
      followUps = isId
        ? ['Apa itu pemadatan tanah?', 'Tanaman apa yang cocok untuk pemula?']
        : ['What is soil compaction?', 'How should I start a backyard garden?']
    } else if (/(ph|asam|basa|acid|alkalin|lime|kapur)/.test(q)) {
      content = isId
        ? 'pH tanah memengaruhi kemudahan akar menyerap hara, namun **tidak ada satu pH ideal untuk semua tanaman**. Banyak sayuran tumbuh baik sekitar 6,0–7,0 sebagai panduan awal. Selalu verifikasi pH dengan alat/uji yang dapat dipercaya sebelum menambahkan kapur atau belerang, dan jangan melupakan drainase serta bahan organik.' +
          gardenNote + assessmentNote
        : 'Soil pH influences nutrient availability, but **no single pH fits every plant**. Many vegetables sit roughly within 6.0–7.0 as an illustrative starting band. Always verify pH using a reliable meter or lab test before adding lime or sulfur, and remember pH is only one piece alongside drainage, compaction, and organic matter.' +
          gardenNote + assessmentNote
      followUps = isId
        ? ['Apa beda kesuburan dan kesehatan tanah?', 'Mengapa bahan organik penting?']
        : ['What is the difference between soil fertility and soil health?', 'Why does organic matter matter?']
    } else if (/(fertiliz|pupuk|dose|dosis|npk|urea)/.test(q)) {
      content = isId
        ? 'SoilSense AI **tidak meresepkan dosis pupuk kimia pasti** tanpa bukti uji tanah yang memadai. Sebelum membeli pupuk, pastikan masalah utamanya bukan penyiraman, drainase, pemadatan, atau kurang cahaya. Untuk perawatan umum jangka panjang, kompos matang dan mulsa jauh lebih aman bagi pemula.' +
          gardenNote
        : 'SoilSense AI does **not** prescribe exact chemical fertilizer doses without verified soil-test evidence. Before buying fertilizer, rule out watering, drainage, compaction, and sunlight constraints first. For general long-term care, finished compost and mulch are safer starting steps.' +
          gardenNote
      followUps = isId
        ? ['Apa yang bisa dilakukan kit uji tanah rumahan?', 'Bagaimana cara mulai membuat rencana tindakan?']
        : ['What can a home soil test tell me?', 'How should I prioritize soil checks?']
    } else if (/(compact|padat|keras|clay|liat|texture|tekstur)/.test(q)) {
      content = isId
        ? 'Pemadatan tanah menyempitkan pori udara dan air sehingga akar sulit menembus meski hara cukup. Cobalah uji tusuk kayu ke tanah lembap untuk melihat di kedalaman mana tanah terasa keras. Hindari mencangkul tanah liat saat becek — tambahkan kompos matang dan pertimbangkan bedeng tinggi bila perlu.' +
          gardenNote
        : 'Soil compaction squeezes away pore space for roots, oxygen, and rainwater. Push a stick into slightly moist soil to find where hard resistance begins. Avoid tilling wet clay soil; instead protect the surface with mulch, add mature compost over time, and consider raised beds where subsoil is very hard.' +
          gardenNote
      followUps = isId
        ? ['Tanaman apa yang cocok untuk tanah padat?', 'Bagaimana cara cek drainase?']
        : ['Which crops dislike heavy clay?', 'How do I improve drainage safely?']
    } else if (/(start|mulai|beginner|pemula|crop|tanaman|recommend|rekomendasi)/.test(q)) {
      content = isId
        ? 'Untuk memulai kebun pekarangan dengan mudah:\n1. Amati sinar matahari harian (banyak sayuran buah butuh cahaya penuh).\n2. Pastikan drainase baik dan tambahkan kompos matang.\n3. Mulailah dengan tanaman tangguh seperti **sawi hijau, selada, lobak, kemangi, atau buncis**.\n4. Gunakan menu **Rekomendasi Tanaman** untuk membandingkan kondisi tanah yang Anda ketahui.' +
          gardenNote
        : 'A calm way to start a backyard vegetable garden:\n1. Observe daily sunlight (fruiting crops need generous sun).\n2. Check drainage and loosen topsoil with mature compost.\n3. Start with forgiving crops like **mustard greens, lettuce, radish, basil, or green beans**.\n4. Open **Crop Recommendation** to compare crops against the conditions you know.' +
          gardenNote
      followUps = isId
        ? ['Mengapa daun menguning tidak selalu kurang nitrogen?', 'Apa yang tidak bisa diukur dari foto?']
        : ['Why do yellow leaves not always mean nitrogen deficiency?', 'Can a photo measure soil NPK?']
    } else {
      content = isId
        ? 'Saya adalah **Asisten Demo Lokal** dengan respons edukasi yang telah disiapkan (bukan model AI langsung).\n\nSaya dapat membantu menjelaskan:\n- Mengapa daun menguning atau tanaman layu\n- pH tanah, NPK, drainase, pemadatan, dan kompos\n- Keterbatasan foto dan uji tanah rumahan\n- Cara memulai kebun sayur pekarangan\n\nInformasi apa yang sedang Anda amati pada kebun atau tanaman Anda?' +
          gardenNote
        : 'I am the **Local Demo Assistant** providing predefined educational responses (not a live AI model).\n\nI can help explain:\n- Why leaves turn yellow or plants wilt\n- Soil pH, NPK, drainage, compaction, and compost\n- What photos and home soil kits can and cannot tell you\n- Simple steps to start a backyard vegetable garden\n\nWhat symptom or soil condition would you like to explore?' +
          gardenNote
      followUps = isId
        ? ['Mengapa daun tomat saya menguning?', 'Bisakah foto mengukur NPK tanah?', 'Bagaimana cara cek drainase?']
        : ['Why are my tomato leaves turning yellow?', 'Can a photo measure soil NPK?', 'My plant is wilting — should I water more?']
    }

    return {
      id: generateId('msg'),
      role: 'assistant',
      content,
      mode: 'demo_local',
      timestamp: new Date().toISOString(),
      followUps,
      sources,
      dataSourceBadge: 'rule_based',
      limitations: isId
        ? 'Respons edukasi berbasis templat lokal (Mode Demo). Bukan saran agronomi profesional atau hasil laboratorium.'
        : 'Predefined local educational template (Demo Mode). Not connected to a live AI API or soil laboratory.',
    }
  }
}

/**
 * Placeholder interface for future server-side live AI integration.
 * Kept strictly disabled when VITE_ASSISTANT_API_URL is unset so no secrets ever live in the frontend.
 */
export class RemoteAssistantProvider implements AssistantProvider {
  readonly mode = 'live_ai' as const
  readonly label = 'Live AI Assistant (Backend Required)'
  private readonly endpoint = import.meta.env.VITE_ASSISTANT_API_URL as string | undefined

  isAvailable(): boolean {
    return Boolean(this.endpoint && this.endpoint.trim().startsWith('https://'))
  }

  async reply(_question: string, _context: AssistantContext): Promise<AssistantMessage> {
    throw new Error(
      'Live AI backend is not configured in this local prototype. Switch to Demo Assistant mode.',
    )
  }
}

export const demoAssistant = new DemoAssistantProvider()
export const remoteAssistant = new RemoteAssistantProvider()

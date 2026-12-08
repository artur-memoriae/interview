import type { PracticeStatus, PracticeType } from '@interview/api'

export const practiceStatusLabels: Record<PracticeStatus, string> = {
  new: 'Nuova',
  submitted: 'Compilata',
  completed: 'Completata',
}

export const practiceStatusOrder: PracticeStatus[] = ['new', 'submitted', 'completed']

/** User-facing texts shown for one type of practice. */
export type PracticeContent = {
  title: string
  shortTitle: string
  description: string
  addressLabel: string
  codeLabel: string
  codeHint: string
}

export const practiceContentByType: Record<PracticeType, PracticeContent> = {
  tari: {
    title: 'Pratica TARI',
    shortTitle: 'TARI',
    description:
      'Ci occupiamo della cessazione o della voltura della tassa sui rifiuti intestata al defunto.',
    addressLabel: "Indirizzo dell'immobile",
    codeLabel: 'Codice contribuente',
    codeHint: "Lo trovi sull'avviso di pagamento TARI inviato dal Comune.",
  },
  utility: {
    title: 'Utenze luce e gas',
    shortTitle: 'Utenze',
    description:
      'Gestiamo la voltura o la disdetta dei contratti di fornitura intestati al defunto.',
    addressLabel: 'Indirizzo di fornitura',
    codeLabel: 'Codice POD o PDR',
    codeHint: 'Lo trovi nella prima pagina della bolletta.',
  },
  inheritance: {
    title: 'Successione',
    shortTitle: 'Successione',
    description:
      'Prepariamo la dichiarazione di successione e la ripartizione dei beni tra gli eredi.',
    addressLabel: 'Ultima residenza del defunto',
    codeLabel: 'Codice fiscale del defunto',
    codeHint: 'Lo trovi sulla tessera sanitaria del defunto.',
  },
}

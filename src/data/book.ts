/* ------------------------------------------------------------------
   THE NOTEBOOK. Two sections, each with its own words.
   Add an entry anywhere in a section; the list sorts itself, and
   entries with the same date land under the same day.
     word     the correct version
     wrong    what you said (null for a new word)
     respell  plain respelling, lowercase, hyphenated
     rule     one sentence
     example  one sentence that contains the word
     mark     the part of the example to highlight
     ar       Arabic meaning
     added    YYYY-MM-DD
   ------------------------------------------------------------------ */

export type Lang = 'en' | 'fr'

export const LANGS: Lang[] = ['en', 'fr']

export const DAILY = 5 // words per day, per section
export const STORE_KEY = 'carnet.v2'

export interface RawEntry {
  word: string
  wrong: string | null
  respell: string
  rule: string
  example: string
  mark: string
  ar: string
  added: string
}

export interface Section {
  title: string
  hello: string
  entries: RawEntry[]
}

export const BOOK: Record<Lang, Section> = {
  en: {
    title: 'English',
    hello: 'Hello',
    entries: [
      {
        word: 'discuss',
        wrong: 'discuss about',
        respell: 'dis-kuss',
        rule: 'Discuss already means “talk about”, so it takes its object directly, with no preposition.',
        example: 'We need to discuss the budget before Friday.',
        mark: 'discuss',
        ar: 'يناقش',
        added: '2026-12-21',
      },
      {
        word: 'I agree',
        wrong: 'I am agree',
        respell: 'eye uh-gree',
        rule: 'Agree is a verb on its own, so it never needs “am” in front of it.',
        example: 'I agree with you about the plan.',
        mark: 'I agree',
        ar: 'أوافق',
        added: '2026-12-21',
      },
      {
        word: 'information',
        wrong: 'informations',
        respell: 'in-fer-may-shun',
        rule: 'Information is uncountable, so it never takes an s or “a”.',
        example: 'She gave me some useful information.',
        mark: 'information',
        ar: 'معلومات',
        added: '2026-12-19',
      },
      {
        word: 'advice',
        wrong: 'advices',
        respell: 'ad-vyss',
        rule: 'Advice is uncountable: say “some advice” or “a piece of advice”, never “advices”.',
        example: 'Let me give you a piece of advice.',
        mark: 'advice',
        ar: 'نصيحة',
        added: '2026-12-19',
      },
      {
        word: 'possibly',
        wrong: 'eventually',
        respell: 'poss-ih-blee',
        rule: '“Eventually” means “in the end”, not “maybe”; it is a false friend of the French éventuellement.',
        example: 'I can possibly join you after work.',
        mark: 'possibly',
        ar: 'ربما',
        added: '2026-12-19',
      },
      {
        word: 'nice',
        wrong: 'sympathetic',
        respell: 'nyss',
        rule: '“Sympathetic” means feeling sorry for someone; for a friendly person, say “nice”.',
        example: 'Your neighbour seems really nice.',
        mark: 'nice',
        ar: 'لطيف',
        added: '2026-12-16',
      },
      {
        word: 'whereas',
        wrong: null,
        respell: 'wair-az',
        rule: '“Whereas” joins two contrasting facts inside one sentence.',
        example: 'He loves tea, whereas she prefers coffee.',
        mark: 'whereas',
        ar: 'بينما',
        added: '2026-12-14',
      },
      {
        word: 'many people',
        wrong: 'much people',
        respell: 'men-ee pee-pul',
        rule: 'Use “many” with countable nouns and “much” with uncountable ones.',
        example: 'Many people were waiting outside.',
        mark: 'Many people',
        ar: 'كثير من الناس',
        added: '2026-12-14',
      },
    ],
  },
  fr: {
    title: 'French',
    hello: 'Bonjour',
    entries: [
      {
        word: 'je suis allé',
        wrong: 'j’ai allé',
        respell: 'zhuh swee za-lay',
        rule: 'Aller forms its past tense with être, not avoir.',
        example: 'Hier, je suis allé au marché.',
        mark: 'je suis allé',
        ar: 'ذهبتُ',
        added: '2026-12-21',
      },
      {
        word: 'un problème',
        wrong: 'une problème',
        respell: 'uhn pro-blem',
        rule: 'Problème ends in -e but is masculine, so it takes un and le.',
        example: 'On a un problème avec la réservation.',
        mark: 'un problème',
        ar: 'مشكلة',
        added: '2026-12-20',
      },
      {
        word: 'j’ai chaud',
        wrong: 'je suis chaud',
        respell: 'zhay shoh',
        rule: 'Feeling hot or cold is expressed with avoir, not être.',
        example: 'J’ai chaud, ouvre la fenêtre.',
        mark: 'J’ai chaud',
        ar: 'أشعر بالحر',
        added: '2026-12-20',
      },
      {
        word: 'beaucoup de gens',
        wrong: 'beaucoup des gens',
        respell: 'boh-koo duh zhahn',
        rule: 'After beaucoup, use de on its own, without the article.',
        example: 'Il y a beaucoup de gens dans la rue.',
        mark: 'beaucoup de gens',
        ar: 'كثير من الناس',
        added: '2026-12-18',
      },
      {
        word: 'en fait',
        wrong: 'actuellement',
        respell: 'ahn fet',
        rule: 'Actuellement means “currently”; to say “actually”, use en fait.',
        example: 'En fait, je n’ai pas encore décidé.',
        mark: 'En fait',
        ar: 'في الواقع',
        added: '2026-12-18',
      },
      {
        word: 'je me suis levé',
        wrong: 'je m’ai levé',
        respell: 'zhuh muh swee luh-vay',
        rule: 'Reflexive verbs form the past tense with être, so it is “me suis”.',
        example: 'Ce matin, je me suis levé tôt.',
        mark: 'je me suis levé',
        ar: 'استيقظتُ',
        added: '2026-12-15',
      },
      {
        word: 'pourtant',
        wrong: null,
        respell: 'poor-tahn',
        rule: 'Pourtant introduces something surprising that goes against what was just said.',
        example: 'Il est fatigué, pourtant il continue.',
        mark: 'pourtant',
        ar: 'ومع ذلك',
        added: '2026-12-15',
      },
    ],
  },
}

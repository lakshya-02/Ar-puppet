export const performers = [
  {
    id: 'guitarist',
    rig: 'Guitarist',
    hi: 'गिटार वादक',
    modes: ['Music'],
    gesture: 'strum',
    audio: 'guitar',
    scene: 'concert',
    tutorial: { en: 'Move any finger to play a note.', hi: 'सुर बजाने के लिए कोई भी उँगली हिलाएँ।' },
  },
  {
    id: 'kathputli',
    rig: 'Kathputli',
    hi: 'कठपुतली',
    modes: ['Dance', 'Duo'],
    gesture: 'tilt',
    audio: 'folk',
    scene: 'rajasthan',
    tutorial: {
      en: 'Tilt your palm to sway. Move your fingers to lead the dance.',
      hi: 'हथेली झुकाकर कठपुतली को झुलाएँ। उँगलियों से नृत्य को दिशा दें।',
    },
  },
  {
    id: 'timpanist',
    rig: 'Timpanist',
    hi: 'टिम्पनी वादक',
    modes: ['Drums'],
    gesture: 'curl',
    audio: 'timpani',
    scene: 'orchestra',
    tutorial: {
      en: 'Curl the index or middle finger to strike. Lift to reset.',
      hi: 'तर्जनी या मध्यमा मोड़कर ढोल बजाएँ। फिर उँगली सीधी करें।',
    },
  },
  {
    id: 'street-star',
    rig: 'Street Star',
    hi: 'स्ट्रीट स्टार',
    modes: ['Solo'],
    gesture: 'wave',
    audio: 'pop',
    scene: 'street',
    tutorial: {
      en: 'Right hand greets. Left hand dances.',
      hi: 'दायाँ हाथ दिखाकर नमस्ते करें। बायाँ हाथ दिखाकर नाचें।',
    },
  },
  {
    id: 'folk-dancer',
    rig: 'Folk Dancer',
    hi: 'लोक नर्तक',
    modes: ['Duo'],
    gesture: 'tilt',
    audio: 'folk',
    scene: 'rajasthan',
    tutorial: { en: 'Raise both hands to dance together.', hi: 'साथ नाचने के लिए दोनों हाथ उठाएँ।' },
  },
]

/** @param {string} key */
export function performer(key) {
  return performers.find(({ id, rig }) => key === id || key === rig)
}
/** @param {string} mode */
export function modePerformer(mode) {
  const actor = performers.find(({ modes }) => modes.includes(mode))
  if (!actor) throw new Error('Unknown stage mode.')
  return actor
}

const defaults = {
  Music: [modePerformer('Music').rig, 'Folk Dancer'],
  Solo: [modePerformer('Solo').rig, 'Folk Dancer'],
  Duo: [modePerformer('Duo').rig, 'Folk Dancer'],
  Dance: [modePerformer('Dance').rig, 'Folk Dancer'],
  Drums: [modePerformer('Drums').rig, 'Folk Dancer'],
}

/**
 * Real touch phones remain phones during landscape rotation; a narrow
 * desktop browser is not a phone. Screen dimensions are physical CSS pixels.
 * @param {number} width
 * @param {number} height
 * @param {boolean} coarse
 */
export function phoneProfile(width, height, coarse) {
  return !!coarse && Math.min(width, height) > 0 && Math.min(width, height) < 600
}

/** @param {string} character */
export function releasedCharacter(character) {
  return performer(character)?.rig === character
}

/** @param {number} index */
export function defaultCharacter(index) {
  return defaults.Music[index]
}

/**
 * Mode policy remembers only assist choices; released mode casts are fixed. Performer identity,
 * timeline, tracking, physics and render state remain owned by each performer.
 * @template {{character: string, assist: string}} Player
 */
export class StageCast {
  /** @type {keyof typeof defaults} */
  #mode = 'Music'
  #editing = 0
  #phone = false
  /** @type {Map<string, string[]>} */
  #memory = new Map()
  #cast

  /** @param {Player[]} players */
  constructor(players, phone = false) {
    if (players.length !== 2) throw new Error('The stage supports two performer slots.')
    this.players = players
    this.#cast = [players[0]]
    this.#phone = phone
    this.reset()
  }

  get mode() {
    return this.#mode
  }
  get phone() {
    return this.#phone
  }
  /** @param {boolean} phone */
  setPhone(phone) {
    this.#phone = phone
    return this.allowsMode(this.#mode) ? null : this.switch('Music')
  }
  /** @param {string} name */
  allowsMode(name) {
    return Object.hasOwn(defaults, name) && name !== (this.#phone ? 'Duo' : 'Dance')
  }
  get duo() {
    return this.#mode === 'Duo'
  }
  get cast() {
    return this.#cast
  }
  get editing() {
    return this.#editing
  }
  get selected() {
    return this.players[this.#editing]
  }

  /** @param {string} character */
  allowsCharacter(character) {
    return character === defaults[this.#mode][this.#editing]
  }

  /** @param {number} index */
  choose(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.#cast.length) return false
    this.#editing = index
    return true
  }

  /** @param {keyof typeof defaults} name */
  switch(name) {
    if (!Object.hasOwn(defaults, name)) throw new Error('Unknown stage mode.')
    if (!this.allowsMode(name)) throw new Error('Duo is available on tablet and desktop.')
    const previous = this.#mode
    const changed = previous !== name
    const castChanged = this.duo !== (name === 'Duo')
    if (changed) {
      this.#memory.set(
        previous,
        this.players.map(({ assist }) => assist),
      )
      const memory = this.#memory.get(name)
      this.players.forEach((p, i) => {
        p.assist = memory?.[i] || (name === 'Duo' ? 'Auto dance' : name === 'Dance' ? 'Dance' : 'Manual')
      })
      this.#mode = name
    }
    this.players.forEach((p, i) => {
      p.character = defaults[name][i]
    })
    if (castChanged) this.#cast = this.duo ? this.players : [this.players[0]]
    this.#editing = 0
    return { previous, changed, castChanged }
  }

  reset() {
    const castChanged = this.duo
    this.#memory.clear()
    this.#mode = 'Music'
    this.#editing = 0
    this.#cast = [this.players[0]]
    this.players.forEach((p, i) => {
      p.character = defaults[this.#mode][i]
      p.assist = 'Manual'
    })
    return castChanged
  }
}

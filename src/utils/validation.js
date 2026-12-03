/**
 * Retourne la liste des domaines universitaires autorisés depuis .env
 * (par défaut : ['um6p.ma']).
 */
export function getAllowedEmailDomains() {
  const raw = import.meta.env?.VITE_ALLOWED_EMAIL_DOMAINS || 'um6p.ma'
  return raw
    .split(',')
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean)
}

/**
 * Vérifie que l'adresse e-mail est syntaxiquement valide et appartient
 * à un domaine universitaire autorisé (ex: etudiant@um6p.ma ou @emines.um6p.ma).
 *
 * @param {string} email
 * @returns {boolean}
 */
export function isUniversityEmail(email) {
  if (!email || typeof email !== 'string') return false
  const normalized = email.trim().toLowerCase()
  const emailRegex = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/
  const match = normalized.match(emailRegex)
  if (!match) return false

  const emailDomain = match[1]
  const allowedDomains = getAllowedEmailDomains()

  return allowedDomains.some(
    (allowed) => emailDomain === allowed || emailDomain.endsWith(`.${allowed}`)
  )
}

/**
 * Formate une date ISO (ex: "2024-07-01T18:00:00Z") en format lisible en français.
 *
 * @param {string} isoString
 * @returns {string}
 */
export function formatEventDate(isoString) {
  if (!isoString) return 'Date à confirmer'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString

  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Traduit les codes d'erreur Firebase Authentication en messages clairs en français.
 *
 * @param {unknown} error
 * @returns {string}
 */
export function mapFirebaseAuthError(error) {
  const code = error?.code || ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail universitaire est déjà associée à un compte.'
    case 'auth/invalid-email':
      return "Le format de l'adresse e-mail est invalide."
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.'
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez réessayer dans quelques minutes.'
    case 'auth/network-request-failed':
      return 'Erreur réseau. Vérifiez votre connexion Internet.'
    default:
      return error?.message || "Une erreur d'authentification est survenue."
  }
}

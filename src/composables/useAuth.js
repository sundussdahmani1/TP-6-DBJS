import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase/config'
import {
  getAllowedEmailDomains,
  isUniversityEmail,
  mapFirebaseAuthError,
} from '../utils/validation'

// État d'authentification partagé entre tous les composants de l'application
const user = ref(null)
const authReady = ref(!isFirebaseConfigured)
const authLoading = ref(false)
const authError = ref('')

let listenerInitialized = false

function initAuthListener() {
  if (listenerInitialized || !isFirebaseConfigured || !auth) return
  listenerInitialized = true

  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
    authReady.value = true
  })
}

initAuthListener()

/**
 * Composable d'authentification Firebase pour les étudiants de l'UM6P.
 * Garantit la validation du domaine e-mail universitaire lors de l'inscription et de la connexion.
 */
export function useAuth() {
  const isAuthenticated = computed(() => Boolean(user.value))
  const allowedDomainsLabel = computed(() =>
    getAllowedEmailDomains()
      .map((d) => `@${d}`)
      .join(' / ')
  )

  function clearError() {
    authError.value = ''
  }

  function validateEmailOrThrow(email) {
    if (!isUniversityEmail(email)) {
      throw new Error(
        `Veuillez utiliser votre adresse e-mail universitaire (${allowedDomainsLabel.value}).`
      )
    }
  }

  async function register({ email, password, displayName }) {
    authError.value = ''
    if (!isFirebaseConfigured || !auth) {
      authError.value = 'Firebase n’est pas encore configuré (.env manquant).'
      return false
    }

    const trimmedEmail = email.trim().toLowerCase()
    const trimmedName = displayName?.trim() || ''

    try {
      validateEmailOrThrow(trimmedEmail)
      authLoading.value = true

      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
      )

      if (trimmedName) {
        await updateProfile(credential.user, { displayName: trimmedName })
        // Rafraîchit la référence réactive avec le displayName mis à jour
        user.value = { ...credential.user, displayName: trimmedName }
      }
      return true
    } catch (error) {
      authError.value = error?.code
        ? mapFirebaseAuthError(error)
        : error.message
      return false
    } finally {
      authLoading.value = false
    }
  }

  async function login({ email, password }) {
    authError.value = ''
    if (!isFirebaseConfigured || !auth) {
      authError.value = 'Firebase n’est pas encore configuré (.env manquant).'
      return false
    }

    const trimmedEmail = email.trim().toLowerCase()

    try {
      validateEmailOrThrow(trimmedEmail)
      authLoading.value = true
      await signInWithEmailAndPassword(auth, trimmedEmail, password)
      return true
    } catch (error) {
      authError.value = error?.code
        ? mapFirebaseAuthError(error)
        : error.message
      return false
    } finally {
      authLoading.value = false
    }
  }

  async function logout() {
    if (!auth) return
    authError.value = ''
    await signOut(auth)
  }

  return {
    user,
    authReady,
    authLoading,
    authError,
    isAuthenticated,
    allowedDomainsLabel,
    clearError,
    register,
    login,
    logout,
  }
}

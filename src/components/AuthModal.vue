<script setup>
import { ref, watch } from 'vue'
import { useAuth } from '../composables/useAuth'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialMode: {
    type: String,
    default: 'login',
  },
})

const emit = defineEmits(['close', 'authenticated'])

const { register, login, authLoading, authError, allowedDomainsLabel, clearError } =
  useAuth()

const mode = ref(props.initialMode)
const displayName = ref('')
const email = ref('')
const password = ref('')
const showPassword = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      mode.value = props.initialMode || 'login'
      clearError()
    }
  }
)

function switchMode(nextMode) {
  mode.value = nextMode
  clearError()
}

async function handleSubmit() {
  let success = false
  if (mode.value === 'register') {
    success = await register({
      email: email.value,
      password: password.value,
      displayName: displayName.value,
    })
  } else {
    success = await login({
      email: email.value,
      password: password.value,
    })
  }

  if (success) {
    password.value = ''
    emit('authenticated')
    emit('close')
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      @click.self="$emit('close')"
    >
      <div class="modal-card">
        <button
          type="button"
          class="modal-close"
          aria-label="Fermer la fenêtre de connexion"
          @click="$emit('close')"
        >
          ✕
        </button>

        <div class="modal-header">
          <span class="modal-badge">Accès UM6P</span>
          <h2 id="auth-modal-title">
            {{
              mode === 'login'
                ? 'Connexion étudiante'
                : 'Créer un compte étudiant'
            }}
          </h2>
          
        </div>

        <div class="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'login'"
            :class="['tab-btn', { active: mode === 'login' }]"
            @click="switchMode('login')"
          >
            Se connecter
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'register'"
            :class="['tab-btn', { active: mode === 'register' }]"
            @click="switchMode('register')"
          >
            S'inscrire
          </button>
        </div>

        <form class="auth-form" @submit.prevent="handleSubmit">
          <div v-if="mode === 'register'" class="form-field">
            <label for="auth-name">Nom complet</label>
            <input
              id="auth-name"
              v-model="displayName"
              type="text"
              autocomplete="name"
              placeholder="Ex : Sondosse Dahmani"
              required
            />
          </div>

          <div class="form-field">
            <label for="auth-email">Adresse e-mail universitaire</label>
            <input
              id="auth-email"
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="prenom.nom@um6p.ma"
              required
            />
          </div>

          <div class="form-field">
            <label for="auth-password">Mot de passe</label>
            <div class="password-wrapper">
              <input
                id="auth-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                :autocomplete="
                  mode === 'login' ? 'current-password' : 'new-password'
                "
                minlength="6"
                placeholder="Minimum 6 caractères"
                required
              />
              <button
                type="button"
                class="toggle-password"
                :aria-label="
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                "
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Masquer' : 'Afficher' }}
              </button>
            </div>
          </div>

          <p v-if="authError" class="alert alert-error" role="alert">
            {{ authError }}
          </p>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            :disabled="authLoading"
          >
            <span v-if="authLoading">Traitement en cours...</span>
            <span v-else-if="mode === 'login'">Se connecter</span>
            <span v-else>Créer mon compte</span>
          </button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref } from 'vue'
import { isFirebaseConfigured } from './firebase/config'
import { useAuth } from './composables/useAuth'
import { useEvents } from './composables/useEvents'
import um6pLogo from './assets/um6p-logo.png'
import Navbar from './components/Navbar.vue'
import AuthModal from './components/AuthModal.vue'
import EventCard from './components/EventCard.vue'
import CreateEventModal from './components/CreateEventModal.vue'
import FirebaseSetupBanner from './components/FirebaseSetupBanner.vue'

const { user, authReady, isAuthenticated, logout } = useAuth()
const {
  events,
  userVotes,
  loadingEvents,
  eventsError,
  votingEventId,
  seeding,
  castVote,
  createEvent,
  seedSampleEvents,
} = useEvents(user)

const authModalOpen = ref(false)
const authModalMode = ref('login')
const createModalOpen = ref(false)
const searchQuery = ref('')
const priceFilter = ref('all') // 'all' | 'free' | 'paid'
const toastMessage = ref('')
const toastType = ref('success') // 'success' | 'error'

let toastTimeout = null

function showToast(message, type = 'success') {
  toastMessage.value = message
  toastType.value = type
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastMessage.value = ''
  }, 4000)
}

function openAuthModal(mode = 'login') {
  authModalMode.value = mode
  authModalOpen.value = true
}

const filteredEvents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return events.value.filter((ev) => {
    const matchesQuery =
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.description?.toLowerCase().includes(q)

    const isFreeEvent = Boolean(ev.isFree) || Number(ev.Price) === 0
    const matchesFilter =
      priceFilter.value === 'all' ||
      (priceFilter.value === 'free' && isFreeEvent) ||
      (priceFilter.value === 'paid' && !isFreeEvent)

    return matchesQuery && matchesFilter
  })
})

const totalVotesCast = computed(() =>
  events.value.reduce(
    (sum, ev) => sum + (Number(ev.yesVotes) || 0) + (Number(ev.noVotes) || 0),
    0
  )
)

const userVotesCount = computed(() => Object.keys(userVotes.value).length)

async function handleVote({ eventId, choice }) {
  try {
    await castVote(eventId, choice)
    showToast(
      `Votre vote "${choice === 'yes' ? 'Yes' : 'No'}" a bien été enregistré.`,
      'success'
    )
  } catch (error) {
    showToast(
      error?.message || "Erreur lors de l'enregistrement du vote.",
      'error'
    )
  }
}

async function handleSeedEvents() {
  try {
    await seedSampleEvents()
    showToast('4 événements de démonstration ont été ajoutés à Firestore.')
  } catch (error) {
    showToast(
      error?.message || "Impossible d'ajouter les événements de démonstration.",
      'error'
    )
  }
}

async function handleLogout() {
  await logout()
  showToast('Vous êtes déconnecté.')
}
</script>

<template>
  <div class="app-shell">
    <Navbar
      :user="user"
      :is-firebase-configured="isFirebaseConfigured"
      :active-filter="priceFilter"
      @open-auth="openAuthModal"
      @open-create="createModalOpen = true"
      @logout="handleLogout"
      @select-filter="(filter) => (priceFilter = filter)"
    />

    <!-- Bannière Hero universitaire inspirée du modèle -->
    <section class="hero-banner">
      <div class="hero-overlay"></div>
      <div class="container hero-banner-content">
        <p class="hero-subtitle-top">
          Université Mohammed VI Polytechnique
        </p>
        <h1 class="hero-title-box">
          Participez aux choix des prochains événements du campus
        </h1>
        <p class="hero-lead">
          Connectez-vous avec votre adresse e-mail universitaire pour voter
          <strong>Yes</strong> ou <strong>No</strong> en temps réel. Chaque
          étudiant dispose d'un vote unique par événement.
        </p>

        <div class="hero-cta">
          <template v-if="authReady && !isAuthenticated">
            <button
              type="button"
              class="btn btn-white"
              @click="openAuthModal('login')"
            >
              Se connecter
            </button>
            <button
              type="button"
              class="btn btn-green"
              @click="openAuthModal('register')"
            >
              Créer un compte étudiant
            </button>
          </template>
          <template v-else-if="isAuthenticated">
            <a href="#events" class="btn btn-white">
              Consulter les événements
            </a>
            <button
              type="button"
              class="btn btn-green"
              @click="createModalOpen = true"
            >
              + Proposer un événement
            </button>
          </template>
        </div>
      </div>
    </section>

    <!-- Bandeau blanc chevauchant à 4 colonnes comme sur le modèle -->
    <section class="container highlights-wrap" aria-label="Statistiques générales">
      <div class="highlights-bar">
        <div class="highlight-item">
          <div>
            <strong>{{ events.length }} Événement{{ events.length > 1 ? 's' : '' }}</strong>
            <span>Proposés sur le campus</span>
          </div>
        </div>

        <div class="highlight-item">
          <div>
            <strong>{{ totalVotesCast }} Vote{{ totalVotesCast > 1 ? 's' : '' }}</strong>
            <span>Enregistrés en temps réel</span>
          </div>
        </div>

        <div class="highlight-item">
          <div>
            <strong>Accès @um6p.ma</strong>
            <span>Authentification étudiante</span>
          </div>
        </div>

        <div class="highlight-item">
          <div>
            <strong v-if="isAuthenticated">
              {{ userVotesCount }} Participation{{ userVotesCount > 1 ? 's' : '' }}
            </strong>
            <strong v-else>Vote unique</strong>
            <span>1 choix par étudiant</span>
          </div>
        </div>
      </div>
    </section>

    <main id="events" class="container main-content">
      <FirebaseSetupBanner v-if="!isFirebaseConfigured" />

      <section v-else class="events-section" aria-label="Liste des événements">
        <div class="section-heading">
          <div>
            <h2>Événements &amp; Votes</h2>
            <span class="section-sub">
              Votez Yes ou No pour les prochains rendez-vous universitaires
            </span>
          </div>
          <div class="section-line" aria-hidden="true"></div>
        </div>

        <div class="toolbar">
          <div class="search-box">
            <label for="event-search" class="sr-only">
              Rechercher un événement
            </label>
            <input
              id="event-search"
              v-model="searchQuery"
              type="search"
              placeholder="Rechercher un concert, hackathon, forum..."
            />
          </div>

          <div class="filter-pills" role="group" aria-label="Filtrer par tarif">
            <button
              type="button"
              :class="['filter-pill', { active: priceFilter === 'all' }]"
              @click="priceFilter = 'all'"
            >
              Tous
            </button>
            <button
              type="button"
              :class="['filter-pill', { active: priceFilter === 'free' }]"
              @click="priceFilter = 'free'"
            >
              Gratuits
            </button>
            <button
              type="button"
              :class="['filter-pill', { active: priceFilter === 'paid' }]"
              @click="priceFilter = 'paid'"
            >
              Payants
            </button>
          </div>
        </div>

        <p v-if="eventsError" class="alert alert-error" role="alert">
          {{ eventsError }}
        </p>

        <div v-if="loadingEvents" class="events-grid" aria-busy="true">
          <div v-for="n in 3" :key="n" class="event-skeleton"></div>
        </div>

        <div v-else-if="filteredEvents.length > 0" class="events-grid">
          <EventCard
            v-for="ev in filteredEvents"
            :key="ev.id"
            :event="ev"
            :user-vote="userVotes[ev.id] || null"
            :is-authenticated="isAuthenticated"
            :is-voting="votingEventId === ev.id"
            @vote="handleVote"
            @require-auth="openAuthModal('login')"
          />
        </div>

        <div v-else class="empty-state">
          <h3>Aucun événement trouvé</h3>
          <p v-if="events.length === 0">
            La collection Firestore <code>events</code> est actuellement vide.
            <span v-if="isAuthenticated">
              Vous pouvez ajouter un événement ou charger des exemples en un clic.
            </span>
            <span v-else>
              Connectez-vous pour proposer ou initialiser des événements de test.
            </span>
          </p>
          <p v-else>
            Aucun événement ne correspond à votre recherche actuelle.
          </p>

          <div v-if="events.length === 0 && isAuthenticated" class="empty-actions">
            <button
              type="button"
              class="btn btn-green"
              :disabled="seeding"
              @click="handleSeedEvents"
            >
              {{
                seeding
                  ? 'Ajout en cours...'
                  : 'Charger 4 événements de démonstration'
              }}
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              @click="createModalOpen = true"
            >
              Créer un événement personnalisé
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- Pied de page académique bleu marine -->
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="footer-logo-box">
            <img :src="um6pLogo" alt="UM6P" class="footer-logo" />
          </div>
          <p>
            Portail étudiant de vote pour les événements du campus UM6P.
            Authentification universitaire et synchronisation en temps réel via
            Firebase.
          </p>
        </div>

        <div class="footer-links">
          <h3>Liens rapides</h3>
          <ul>
            <li>
              <a href="#events" @click="priceFilter = 'all'">
                Tous les événements
              </a>
            </li>
            <li>
              <a href="#events" @click="priceFilter = 'free'">
                Événements gratuits
              </a>
            </li>
            <li>
              <a href="#events" @click="priceFilter = 'paid'">
                Événements payants
              </a>
            </li>
            <li>
              <button
                v-if="isAuthenticated"
                type="button"
                class="footer-link-btn"
                @click="createModalOpen = true"
              >
                Proposer un événement
              </button>
              <button
                v-else
                type="button"
                class="footer-link-btn"
                @click="openAuthModal('login')"
              >
                Connexion étudiante
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <span>TP-6 · Vue.js &amp; Firebase (Auth + Firestore + Hosting)</span>
          <span>UM6P Student Event Voting Platform</span>
        </div>
      </div>
    </footer>

    <AuthModal
      :open="authModalOpen"
      :initial-mode="authModalMode"
      @close="authModalOpen = false"
      @authenticated="showToast('Connexion réussie ! Vous pouvez maintenant voter.')"
    />

    <CreateEventModal
      :open="createModalOpen"
      :on-submit-event="createEvent"
      @close="createModalOpen = false"
      @created="showToast('Événement publié dans Firestore !')"
    />

    <Transition name="toast">
      <div
        v-if="toastMessage"
        :class="['toast', toastType === 'error' ? 'toast-error' : 'toast-success']"
        role="status"
        aria-live="polite"
      >
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>

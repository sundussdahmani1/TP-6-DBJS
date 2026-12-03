<script setup>
import um6pLogo from '../assets/um6p-logo.png'

defineProps({
  user: {
    type: Object,
    default: null,
  },
  isFirebaseConfigured: {
    type: Boolean,
    default: true,
  },
  activeFilter: {
    type: String,
    default: 'all',
  },
})

defineEmits(['open-auth', 'open-create', 'logout', 'select-filter'])
</script>

<template>
  <header class="site-header">
    <!-- Barre supérieure bleu marine style portail universitaire -->
    <div class="topbar">
      <div class="container topbar-inner">
        <div class="topbar-right">
          <template v-if="user">
            <span class="topbar-user" :title="user.email">
              {{ user.displayName || user.email }}
            </span>
            <button
              type="button"
              class="topbar-link"
              @click="$emit('logout')"
            >
              Déconnexion
            </button>
            <button
              type="button"
              class="topbar-cta"
              @click="$emit('open-create')"
            >
              + Proposer un événement
            </button>
          </template>

          <template v-else>
            <button
              type="button"
              class="topbar-link"
              @click="$emit('open-auth', 'register')"
            >
              Inscription
            </button>
            <button
              type="button"
              class="topbar-cta"
              @click="$emit('open-auth', 'login')"
            >
              Connexion étudiante
            </button>
          </template>
        </div>
      </div>
    </div>

    <!-- Barre principale blanche avec logo UM6P et navigation -->
    <div class="navbar">
      <div class="container navbar-inner">
        <a href="#" class="brand" aria-label="Accueil UM6P Events">
          <img
            :src="um6pLogo"
            alt="UM6P — University Mohammed VI Polytechnic"
            class="brand-logo"
          />
        </a>

        <nav class="main-nav" aria-label="Navigation des événements">
          <a
            href="#events"
            :class="['nav-link', { active: activeFilter === 'all' }]"
            @click="$emit('select-filter', 'all')"
          >
            Événements
          </a>
          <a
            href="#events"
            :class="['nav-link', { active: activeFilter === 'free' }]"
            @click="$emit('select-filter', 'free')"
          >
            Gratuits
          </a>
          <a
            href="#events"
            :class="['nav-link', { active: activeFilter === 'paid' }]"
            @click="$emit('select-filter', 'paid')"
          >
            Payants
          </a>
          <button
            v-if="user"
            type="button"
            class="nav-link nav-link-btn"
            @click="$emit('open-create')"
          >
            Proposer
          </button>
          <button
            v-else
            type="button"
            class="nav-link nav-link-btn"
            @click="$emit('open-auth', 'login')"
          >
            Espace étudiant
          </button>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import { reactive, ref } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  onSubmitEvent: {
    type: Function,
    required: true,
  },
})

const emit = defineEmits(['close', 'created'])

const form = reactive({
  title: '',
  description: '',
  date: '',
  img: '',
  isFree: true,
  Price: 0,
})

const submitting = ref(false)
const errorMessage = ref('')

function resetForm() {
  form.title = ''
  form.description = ''
  form.date = ''
  form.img = ''
  form.isFree = true
  form.Price = 0
  errorMessage.value = ''
}

async function handleSubmit() {
  errorMessage.value = ''
  submitting.value = true
  try {
    await props.onSubmitEvent({
      title: form.title,
      description: form.description,
      date: form.date,
      img: form.img,
      isFree: form.isFree,
      Price: form.isFree ? 0 : Number(form.Price) || 0,
    })
    resetForm()
    emit('created')
    emit('close')
  } catch (err) {
    errorMessage.value =
      err?.message || "Impossible d'ajouter l'événement pour le moment."
  } finally {
    submitting.value = false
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
      aria-labelledby="create-event-title"
      @click.self="$emit('close')"
    >
      <div class="modal-card">
        <button
          type="button"
          class="modal-close"
          aria-label="Fermer la fenêtre de création"
          @click="$emit('close')"
        >
          ✕
        </button>

        <div class="modal-header">
          <span class="modal-badge">Nouvel événement</span>
          <h2 id="create-event-title">Proposer un événement UM6P</h2>
          <p class="modal-subtitle">
            L'événement sera publié dans Firestore et ouvert aux votes en temps
            réel.
          </p>
        </div>

        <form class="auth-form" @submit.prevent="handleSubmit">
          <div class="form-field">
            <label for="ev-title">Titre de l'événement</label>
            <input
              id="ev-title"
              v-model="form.title"
              type="text"
              placeholder="Ex : Concert de fin d'année"
              required
            />
          </div>

          <div class="form-field">
            <label for="ev-desc">Description</label>
            <textarea
              id="ev-desc"
              v-model="form.description"
              rows="3"
              placeholder="Décrivez brièvement le programme, le lieu ou les objectifs..."
              required
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="ev-date">Date et heure</label>
              <input
                id="ev-date"
                v-model="form.date"
                type="datetime-local"
                required
              />
            </div>

            <div class="form-field">
              <label for="ev-img">URL de l'image (optionnel)</label>
              <input
                id="ev-img"
                v-model="form.img"
                type="url"
                placeholder="https://..."
              />
            </div>
          </div>

          <div class="form-row form-row-align">
            <label class="checkbox-field">
              <input v-model="form.isFree" type="checkbox" />
              <span>Événement gratuit</span>
            </label>

            <div v-if="!form.isFree" class="form-field">
              <label for="ev-price">Prix (MAD)</label>
              <input
                id="ev-price"
                v-model.number="form.Price"
                type="number"
                min="1"
                step="1"
                required
              />
            </div>
          </div>

          <p v-if="errorMessage" class="alert alert-error" role="alert">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            :disabled="submitting"
          >
            {{ submitting ? 'Publication...' : "Publier l'événement" }}
          </button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

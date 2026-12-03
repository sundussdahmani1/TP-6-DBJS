<script setup>
import { computed, ref } from 'vue'
import { formatEventDate } from '../utils/validation'

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
  userVote: {
    type: String,
    default: null, // 'yes' | 'no' | null
  },
  isAuthenticated: {
    type: Boolean,
    default: false,
  },
  isVoting: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['vote', 'require-auth'])

const imageFailed = ref(false)

const yesCount = computed(() => Number(props.event.yesVotes) || 0)
const noCount = computed(() => Number(props.event.noVotes) || 0)
const totalVotes = computed(() => yesCount.value + noCount.value)

const yesPercent = computed(() => {
  if (totalVotes.value === 0) return 50
  return Math.round((yesCount.value / totalVotes.value) * 100)
})

const noPercent = computed(() => {
  if (totalVotes.value === 0) return 50
  return 100 - yesPercent.value
})

const formattedDate = computed(() => formatEventDate(props.event.date))

const priceLabel = computed(() => {
  if (props.event.isFree || Number(props.event.Price) === 0) {
    return 'Gratuit'
  }
  return `${props.event.Price} MAD`
})

function handleVote(choice) {
  if (!props.isAuthenticated) {
    emit('require-auth')
    return
  }
  if (props.userVote || props.isVoting) return
  emit('vote', { eventId: props.event.id, choice })
}
</script>

<template>
  <article class="event-card">
    <div class="event-media">
      <img
        v-if="event.img && !imageFailed"
        :src="event.img"
        :alt="event.title"
        loading="lazy"
        @error="imageFailed = true"
      />
      <div v-else class="event-media-fallback" aria-hidden="true">
        <span>UM6P</span>
      </div>

      <span
        :class="['price-badge', event.isFree ? 'badge-free' : 'badge-paid']"
      >
        {{ priceLabel }}
      </span>

      <span
        v-if="userVote"
        :class="[
          'voted-badge',
          userVote === 'yes' ? 'voted-yes' : 'voted-no',
        ]"
      >
        Voté : {{ userVote === 'yes' ? 'Yes' : 'No' }}
      </span>
    </div>

    <div class="event-body">
      <p class="event-meta">
        <time :datetime="event.date">{{ formattedDate }}</time>
        <span aria-hidden="true">·</span>
        <span>{{ event.isFree ? 'Entrée libre' : `${event.Price} MAD` }}</span>
      </p>

      <h3 class="event-title">{{ event.title }}</h3>
      <p class="event-description">{{ event.description }}</p>

      <div class="vote-stats" aria-label="Résultats des votes en temps réel">
        <div class="vote-stats-header">
          <span class="stat-yes">Yes : {{ yesCount }}</span>
          <span class="stat-total"
            >{{ totalVotes }} vote{{ totalVotes > 1 ? 's' : '' }}</span
          >
          <span class="stat-no">No : {{ noCount }}</span>
        </div>

        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="yesPercent"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="progress-yes"
            :style="{ width: totalVotes === 0 ? '50%' : `${yesPercent}%` }"
          ></div>
        </div>

        <div v-if="totalVotes > 0" class="vote-percents">
          <span>{{ yesPercent }}% favorable</span>
          <span>{{ noPercent }}% défavorable</span>
        </div>
      </div>

      <div class="vote-actions">
        <button
          type="button"
          :class="[
            'btn-vote btn-vote-yes',
            { 'is-selected': userVote === 'yes' },
          ]"
          :disabled="Boolean(userVote) || isVoting"
          :aria-pressed="userVote === 'yes'"
          :aria-label="`Voter Yes pour ${event.title}`"
          @click="handleVote('yes')"
        >
          {{ isVoting ? '...' : 'Yes' }}
        </button>

        <button
          type="button"
          :class="[
            'btn-vote btn-vote-no',
            { 'is-selected': userVote === 'no' },
          ]"
          :disabled="Boolean(userVote) || isVoting"
          :aria-pressed="userVote === 'no'"
          :aria-label="`Voter No pour ${event.title}`"
          @click="handleVote('no')"
        >
          {{ isVoting ? '...' : 'No' }}
        </button>
      </div>

      <p v-if="!isAuthenticated" class="vote-hint">
        Connectez-vous avec votre e-mail universitaire pour voter.
      </p>
      <p v-else-if="userVote" class="vote-hint vote-locked">
        Votre vote unique est enregistré en temps réel.
      </p>
    </div>
  </article>
</template>

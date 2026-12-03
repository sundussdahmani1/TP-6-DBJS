import { ref, watch, onUnmounted } from 'vue'
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'

const SAMPLE_EVENTS = [
  {
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    title: "Concert de fin d'année",
    description:
      "Un concert en plein air sur le campus pour célébrer la fin de l'année universitaire avec les clubs artistiques.",
    date: '2026-07-01T18:00:00Z',
    isFree: false,
    Price: 100,
  },
  {
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
    title: 'Hackathon IA & Développement Durable',
    description:
      '48 heures de création en équipe autour des défis énergétiques et de la ville intelligente à l’UM6P.',
    date: '2026-05-16T09:00:00Z',
    isFree: true,
    Price: 0,
  },
  {
    img: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
    title: 'Forum Entreprises & Stages 2026',
    description:
      'Rencontrez plus de 40 entreprises partenaires pour décrocher un stage PFE ou une opportunité de carrière.',
    date: '2026-04-22T10:00:00Z',
    isFree: true,
    Price: 0,
  },
  {
    img: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80',
    title: 'Gala des Associations Étudiantes',
    description:
      'Soirée de remise des prix et dîner de gala réunissant les membres des bureaux et clubs du campus.',
    date: '2026-06-12T20:00:00Z',
    isFree: false,
    Price: 150,
  },
]

/**
 * Composable gérant les événements Firestore en temps réel et le système de vote unique.
 *
 * @param {import('vue').Ref} userRef Référence réactive vers l'utilisateur connecté
 */
export function useEvents(userRef) {
  const events = ref([])
  const userVotes = ref({})
  const loadingEvents = ref(isFirebaseConfigured)
  const eventsError = ref('')
  const votingEventId = ref(null)
  const seeding = ref(false)

  let unsubscribeEvents = null
  let unsubscribeVotes = null

  function startEventsListener() {
    if (!isFirebaseConfigured || !db) {
      loadingEvents.value = false
      return
    }

    const eventsQuery = query(
      collection(db, 'events'),
      orderBy('date', 'asc')
    )

    unsubscribeEvents = onSnapshot(
      eventsQuery,
      (snapshot) => {
        events.value = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        loadingEvents.value = false
        eventsError.value = ''
      },
      (error) => {
        console.error('Erreur Firestore (events):', error)
        eventsError.value =
          'Impossible de charger les événements depuis Firestore. Vérifiez les règles de sécurité et la configuration.'
        loadingEvents.value = false
      }
    )
  }

  function startVotesListener(uid) {
    if (unsubscribeVotes) {
      unsubscribeVotes()
      unsubscribeVotes = null
    }

    if (!uid || !isFirebaseConfigured || !db) {
      userVotes.value = {}
      return
    }

    const votesQuery = query(
      collection(db, 'votes'),
      where('userId', '==', uid)
    )

    unsubscribeVotes = onSnapshot(
      votesQuery,
      (snapshot) => {
        const nextVotes = {}
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data()
          if (data.eventId && data.vote) {
            nextVotes[data.eventId] = data.vote
          }
        })
        userVotes.value = nextVotes
      },
      (error) => {
        console.error('Erreur Firestore (votes):', error)
      }
    )
  }

  startEventsListener()

  watch(
    () => userRef.value?.uid,
    (uid) => {
      startVotesListener(uid)
    },
    { immediate: true }
  )

  onUnmounted(() => {
    if (unsubscribeEvents) unsubscribeEvents()
    if (unsubscribeVotes) unsubscribeVotes()
  })

  /**
   * Enregistre un vote "yes" ou "no" de manière atomique dans Firestore.
   * L'ID de document déterministe `${eventId}_${userId}` + la transaction Firestore
   * garantissent qu'un étudiant ne peut voter qu'une seule fois par événement.
   *
   * @param {string} eventId
   * @param {'yes' | 'no'} choice
   */
  async function castVote(eventId, choice) {
    const currentUser = userRef.value
    if (!currentUser) {
      throw new Error('Vous devez être connecté pour voter.')
    }
    if (choice !== 'yes' && choice !== 'no') {
      throw new Error('Choix de vote invalide.')
    }
    if (userVotes.value[eventId]) {
      throw new Error('Vous avez déjà voté pour cet événement.')
    }
    if (!db) {
      throw new Error('Firestore non configuré.')
    }

    votingEventId.value = eventId
    const voteDocId = `${eventId}_${currentUser.uid}`
    const voteRef = doc(db, 'votes', voteDocId)
    const eventRef = doc(db, 'events', eventId)
    const nowIso = new Date().toISOString()

    try {
      await runTransaction(db, async (transaction) => {
        const [voteSnap, eventSnap] = await Promise.all([
          transaction.get(voteRef),
          transaction.get(eventRef),
        ])

        if (voteSnap.exists()) {
          throw new Error('Vous avez déjà voté pour cet événement.')
        }
        if (!eventSnap.exists()) {
          throw new Error('Cet événement n’existe plus.')
        }

        const eventData = eventSnap.data()
        const currentYes = Number(eventData.yesVotes) || 0
        const currentNo = Number(eventData.noVotes) || 0

        // Création du document de vote dans la collection "votes"
        transaction.set(voteRef, {
          eventId,
          userId: currentUser.uid,
          vote: choice,
          createdAt: nowIso,
        })

        // Mise à jour atomique du compteur dans la collection "events"
        transaction.update(eventRef, {
          yesVotes: choice === 'yes' ? currentYes + 1 : currentYes,
          noVotes: choice === 'no' ? currentNo + 1 : currentNo,
          updatedAt: nowIso,
        })
      })
    } finally {
      votingEventId.value = null
    }
  }

  /**
   * Ajoute un nouvel événement dans Firestore en respectant le schéma du TP-6.
   */
  async function createEvent({ img, title, description, date, isFree, Price }) {
    if (!userRef.value) {
      throw new Error('Connectez-vous pour proposer un événement.')
    }
    if (!db) {
      throw new Error('Firestore non configuré.')
    }

    const nowIso = new Date().toISOString()
    await addDoc(collection(db, 'events'), {
      img: img?.trim() || SAMPLE_EVENTS[0].img,
      title: title.trim(),
      description: description.trim(),
      date: new Date(date).toISOString(),
      isFree: Boolean(isFree),
      Price: isFree ? 0 : Number(Price) || 0,
      yesVotes: 0,
      noVotes: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    })
  }

  /**
   * Insère les événements de démonstration dans Firestore si la collection est vide.
   */
  async function seedSampleEvents() {
    if (!userRef.value || !db) return
    seeding.value = true
    try {
      const nowIso = new Date().toISOString()
      await Promise.all(
        SAMPLE_EVENTS.map((ev) =>
          addDoc(collection(db, 'events'), {
            ...ev,
            yesVotes: 0,
            noVotes: 0,
            createdAt: nowIso,
            updatedAt: nowIso,
          })
        )
      )
    } finally {
      seeding.value = false
    }
  }

  return {
    events,
    userVotes,
    loadingEvents,
    eventsError,
    votingEventId,
    seeding,
    castVote,
    createEvent,
    seedSampleEvents,
  }
}
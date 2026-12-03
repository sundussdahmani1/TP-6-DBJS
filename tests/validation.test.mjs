import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  formatEventDate,
  isUniversityEmail,
  mapFirebaseAuthError,
} from '../src/utils/validation.js'

// Simule l'absence de import.meta.env hors Vite si nécessaire
globalThis.import ??= {}

describe('Validation adresse e-mail universitaire', () => {
  it('accepte les adresses @um6p.ma et sous-domaines', () => {
    assert.equal(isUniversityEmail('sondosse.dahmani@um6p.ma'), true)
    assert.equal(isUniversityEmail('ETUDIANT@EMINES.UM6P.MA'), true)
  })

  it('refuse les adresses personnelles ou invalides', () => {
    assert.equal(isUniversityEmail('user@gmail.com'), false)
    assert.equal(isUniversityEmail('user@fakeum6p.ma'), false)
    assert.equal(isUniversityEmail('invalid-email'), false)
    assert.equal(isUniversityEmail(''), false)
  })
})

describe('Formatage de date', () => {
  it('formate une date ISO en français', () => {
    const formatted = formatEventDate('2026-07-01T18:00:00Z')
    assert.ok(formatted.includes('2026'))
  })

  it('retourne un libellé par défaut si vide', () => {
    assert.equal(formatEventDate(''), 'Date à confirmer')
  })
})

describe('Traduction des erreurs Firebase Auth', () => {
  it('retourne un message clair pour les codes connus', () => {
    assert.match(
      mapFirebaseAuthError({ code: 'auth/email-already-in-use' }),
      /déjà associée/
    )
    assert.match(
      mapFirebaseAuthError({ code: 'auth/invalid-credential' }),
      /incorrect/
    )
  })
})

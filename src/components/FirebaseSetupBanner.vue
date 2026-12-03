<template>
  <section class="setup-banner" role="region" aria-label="Configuration Firebase requise">
    <div class="setup-banner-icon" aria-hidden="true">⚙️</div>
    <div class="setup-banner-content">
      <h2>Configuration Firebase requise</h2>
      <p>
        Pour activer l'authentification universitaire et la base Firestore en
        temps réel, copiez le fichier <code>.env.example</code> vers
        <code>.env</code> à la racine du projet et renseignez vos identifiants
        Firebase Console :
      </p>
      <pre><code>VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...</code></pre>
      <p class="setup-note">
        Ensuite, redémarrez le serveur Vite (<code>npm run dev</code>).
      </p>
    </div>
  </section>
</template>

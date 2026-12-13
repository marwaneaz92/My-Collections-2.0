# My Collections 0.2
## Get the APK without a computer build
1. Upload everything in this folder, including .github, to the main branch.
2. GitHub > Actions > APK > latest run > Artifacts > my-collections-apk.
3. Unzip on the phone, open app-debug.apk, allow installation from this source.
Nouveautés : sauvegarde par partage sur Android, 8 thèmes, changement du PIN, verrouillage après 3 min.
## Commandes
npm ci · npm run dev · npm run build
## GitHub Pages
Poussez le contenu de ce dossier (avec .github) sur la branche main. Dans Settings > Pages, choisissez Source : GitHub Actions.
## Android
1. npm ci puis npm run android
2. npx cap open android (Android Studio, JDK 17)
3. APK de test : Build > Build APK(s). Release / AAB : Build > Generate Signed Bundle or APK.
Permissions : biométrie (ajoutée par le plugin) et Internet (Capacitor). La galerie et la caméra passent par les sélecteurs Android.
## Fait
PIN et biométrie (APK), collections et sous-dossiers, photos et PDF, recherche, favoris, déplacement, sauvegarde/restauration ZIP, thème clair/sombre.
## Pas encore fait
Éditeur photo, arabe/anglais, thème depuis image, couleurs/icônes de dossiers, pincer pour zoomer, copie, tris et filtres, derniers ajouts, miniatures et nombre de pages PDF, réglages de sécurité (désactiver la biométrie, délai réglable), splash personnalisé.
## Limites
Le PIN verrouille l'écran mais ne chiffre pas les fichiers. PIN oublié : pas de récupération.
## Tests
Vérifié : installation, TypeScript, build Web. Non testé : usage dans un navigateur, tout ce qui concerne un téléphone, compilation de l'APK.

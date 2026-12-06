# Inscription Emballage Cadeaux NOEL – outil web

Page statique (HTML/CSS/JS) + base gratuite Supabase. Aucun serveur à gérer.
Vous envoyez simplement le lien GitHub Pages aux personnes concernées.

## Fichiers
- `index.html`, `style.css`, `app.js`, `logo-croix-scout.svg` : l'application et son logo
- `config.js` : textes, jours, créneaux, couleurs, clés Supabase
- `supabase.sql` : création des tables pour une nouvelle installation
- `admin.html`, `admin.js` : connexion admin et validation des créneaux
- `supabase-validation.sql` : migration sécurisée pour la base existante

## Tester en local (mode démo)
Ouvrir `index.html` dans le navigateur : sans clés Supabase, les données restent dans votre navigateur (bandeau jaune).
La page `admin.html` nécessite Supabase et un compte autorisé.

## Mise en ligne (≈ 15 min)

### 1. Supabase (nouvelle installation uniquement)
1. Créer un compte gratuit sur https://supabase.com puis **New project** (choisir un mot de passe, région Europe).
2. **SQL Editor** → coller le contenu de `supabase.sql` → **Run**.
3. **Project Settings → API** : copier **Project URL** et la clé **anon public**.
4. Les coller dans `config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
   La clé `anon` est publique par conception : ne jamais utiliser la clé `service_role`.

### 2. Activer la validation admin
Cette étape verrouille les réponses validées côté base de données. Sur le projet déjà utilisé, ne pas exécuter `supabase.sql` à nouveau.
1. Dans Supabase, ouvrir **Authentication → Users** et créer votre compte avec votre adresse e-mail et un mot de passe. Confirmer l'adresse depuis le courriel si Supabase le demande.
2. Noter l'UUID de ce compte dans la liste des utilisateurs.
3. Dans **SQL Editor**, coller le contenu de `supabase-validation.sql` puis cliquer **Run**.
4. Toujours dans le SQL Editor, autoriser uniquement votre UUID (remplacer la valeur d'exemple) :
   ```sql
   insert into app_private.admin_users (user_id)
   values ('VOTRE-UUID-SUPABASE-AUTH');
   ```
5. Dans les réglages **Authentication**, désactiver les nouvelles inscriptions après la création du compte admin.
6. Dans **Authentication → URL Configuration**, régler **Site URL** sur `https://scoutscalais-8emecalais.github.io/emballage-noel-2026/` et ajouter `https://scoutscalais-8emecalais.github.io/emballage-noel-2026/admin.html` à **Redirect URLs**. Le bouton « Mot de passe oublié ? » de la page admin utilisera cette adresse de retour.

### 3. GitHub Pages (hébergement du lien)
1. Créer un compte sur https://github.com puis un dépôt **public** (ex. `emballage-noel`).
2. **Add file → Upload files** : envoyer les fichiers du dossier `web` (`index.html`, `admin.html`, `style.css`, `app.js`, `admin.js`, `config.js`, `logo-croix-scout.svg`) puis **Commit**.
3. **Settings → Pages** → Source : *Deploy from a branch*, branche `main`, dossier `/ (root)` → **Save**.
4. Après ~1 minute, le lien est `https://<votre-compte>.github.io/emballage-noel/` : c'est celui à envoyer par mail.
5. La page d'administration est disponible à l'adresse `https://<votre-compte>.github.io/emballage-noel/admin.html`.

## Variante de test mobile
Après avoir téléversé les fichiers modifiés, ajouter `?vue=mobile` à l’URL du site pour afficher un seul jour à la fois avec un sélecteur. L’URL habituelle conserve le tableau complet. Cette variante utilise les mêmes données Supabase.

## Modifier les jours / créneaux
Éditer `jours` dans `config.js` puis ré-envoyer le fichier sur GitHub. Ne pas changer l'`id` d'un jour une fois les inscriptions ouvertes.

## Fonctionnement et limites
- Le bandeau utilise une croix scoute rouge et un titre festif ; les choix Violet, Rouge et Gris utilisent des pastilles colorées. L’angle du tableau indique « Prénom / Nom » et « Créneaux » en diagonale.
- Chacun ajoute sa ligne (nom, prénom, couleur violet, rouge ou gris) puis choisit Oui/Non ; enregistrement automatique, mise à jour en direct chez les autres.
- Chaque réponse validée est verrouillée pour les visiteurs ; les réponses non validées restent modifiables. Tant qu'une réponse est validée, les visiteurs ne peuvent pas modifier l'identité ni supprimer la ligne. L'administrateur peut modifier la personne, ajuster les réponses ou retirer une validation depuis `admin.html`.
- La page admin affiche séparément les Oui en attente et les créneaux validés. Seules les réponses Oui peuvent être validées.
- Plan gratuit Supabase : un projet inactif 7 jours est mis en pause (réactivable en un clic depuis le tableau de bord).
- Sauvegarde : Supabase → Table Editor → Export CSV.

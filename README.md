# Inscription Emballage Cadeaux NOEL – outil web

Page statique (HTML/CSS/JS) + base gratuite Supabase. Aucun serveur à gérer.
Vous envoyez simplement le lien GitHub Pages aux personnes concernées.

## Fichiers
- `index.html`, `style.css`, `app.js`, `logo-croix-scout.svg` : l'application et son logo
- `config.js` : textes, jours, créneaux, couleurs, clés Supabase
- `supabase.sql` : création des tables

## Tester en local (mode démo)
Ouvrir `index.html` dans le navigateur : sans clés Supabase, les données restent dans votre navigateur (bandeau jaune).

## Mise en ligne (≈ 15 min)

### 1. Supabase (stockage partagé)
1. Créer un compte gratuit sur https://supabase.com puis **New project** (choisir un mot de passe, région Europe).
2. **SQL Editor** → coller le contenu de `supabase.sql` → **Run**.
3. **Project Settings → API** : copier **Project URL** et la clé **anon public**.
4. Les coller dans `config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
   La clé `anon` est publique par conception : ne jamais utiliser la clé `service_role`.

### 2. GitHub Pages (hébergement du lien)
1. Créer un compte sur https://github.com puis un dépôt **public** (ex. `emballage-noel`).
2. **Add file → Upload files** : envoyer le contenu du dossier `web` (index.html, style.css, app.js, config.js) puis **Commit**.
3. **Settings → Pages** → Source : *Deploy from a branch*, branche `main`, dossier `/ (root)` → **Save**.
4. Après ~1 minute, le lien est `https://<votre-compte>.github.io/emballage-noel/` : c'est celui à envoyer par mail.

## Variante de test mobile
Après avoir téléversé les fichiers modifiés, ajouter `?vue=mobile` à l’URL du site pour afficher un seul jour à la fois avec un sélecteur. L’URL habituelle conserve le tableau complet. Cette variante utilise les mêmes données Supabase.

## Modifier les jours / créneaux
Éditer `jours` dans `config.js` puis ré-envoyer le fichier sur GitHub. Ne pas changer l'`id` d'un jour une fois les inscriptions ouvertes.

## Fonctionnement et limites
- Le bandeau utilise une croix scoute rouge et un titre festif ; les choix Violet, Rouge et Gris utilisent des pastilles colorées. L’angle du tableau indique « Prénom / Nom » et « Créneaux » en diagonale.
- Chacun ajoute sa ligne (nom, prénom, couleur violet, rouge ou gris) puis choisit Oui/Non ; enregistrement automatique, mise à jour en direct chez les autres.
- Comme dans l'Excel partagé, tout le monde peut modifier ou supprimer toutes les lignes (✏️ / 🗑️).
- Le statut `VALIDE` est déjà accepté par la base ; l'interface de validation sera ajoutée ensuite.
- Plan gratuit Supabase : un projet inactif 7 jours est mis en pause (réactivable en un clic depuis le tableau de bord).
- Sauvegarde : Supabase → Table Editor → Export CSV.

# Shiny Living Dex

Un site statique pour suivre ton shiny living dex : 1025 Pokémon, plus les formes régionales d'Alola, Galar, Hisui et Paldea, avec les noms en français. Ta progression est enregistrée dans `data/progress.json`, dans ton propre repo.

## 1. Mettre le site en ligne
1. Télécharge le ZIP de ce projet (**Code → Download ZIP**) et décompresse-le.
2. Sur GitHub, crée un nouveau repo (public) : **New repository**.
3. Dans ton repo : **Add file → Upload files**, puis glisse le **contenu** du dossier (`index.html`, `app.js`, `style.css`, `data/`…), pas le dossier lui-même. Valide avec **Commit changes**.
4. Va dans **Settings → Pages**, choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
5. Après environ une minute, ton site est sur `https://TON-PSEUDO.github.io/NOM-DU-REPO/`.

Vérifie que `data/progress.json` contient bien `{"version":1,"caught":[]}` pour partir d'un dex vide.

## 2. Activer la sauvegarde dans ton repo (token)
Un site GitHub Pages ne peut pas modifier ton repo sans ta permission. Cette permission s'appelle un **token**. Tu le crées une seule fois :

1. Va sur <https://github.com/settings/personal-access-tokens/new>.
2. Donne un nom au token (par exemple « Shiny Dex ») et mets **Expiration** sur **No expiration**, pour qu'il ne s'arrête jamais de fonctionner.
3. Dans **Repository access**, choisis **Only select repositories** et sélectionne uniquement le repo de ton dex.
4. Dans **Permissions → Repository permissions**, mets **Contents** sur **Read and write**. Laisse tout le reste sur « No access ».
5. Clique sur **Generate token** et copie-le (il commence par `github_pat_`). Il ne sera plus affiché ensuite.
6. Sur ton site, ouvre **Réglages**, colle le token, puis **Enregistrer les réglages**.

À l'ouverture du site, une fenêtre d'aide reprend ces étapes. Elle reste disponible avec le bouton **Aide**.

## 3. Utiliser le site
- Clique sur un Pokémon pour le marquer comme capturé.
- Une fois le token configuré, ton dex est sauvegardé automatiquement 3 secondes après la dernière modification (cela crée un commit dans ton repo). Tu peux désactiver cette option dans les **Réglages**.
- Le bouton **Sauvegarder** permet de forcer l'enregistrement. Si tu quittes la page avec des modifications non sauvegardées, le navigateur te prévient.
- Le site se met à jour environ une minute après une sauvegarde.

## 4. Personnaliser ton site
Le bouton **Personnalisation** ouvre une page pour changer le titre, le favicon (emoji ou image), les couleurs (thèmes prêts à l'emploi ou couleurs libres), les polices et les tailles. L'aperçu est en direct. Les choix sont enregistrés dans `data/config.json` avec le même token que le dex (sauvegarde automatique ou bouton **Enregistrer**). Les fichiers `theme.js`, `custom.js` et `personnalisation.html` font partie du projet : mets-les aussi dans ton repo.

## Bon à savoir
- Le token est stocké dans le navigateur de chaque appareil : recolle-le sur un nouvel appareil. Ne le partage jamais.
- Avec « No expiration », le token n'expire jamais. Si ton compte ou ton organisation ne le permet pas, choisis la durée la plus longue et crée un nouveau token à l'échéance. Tu peux aussi supprimer un token à tout moment dans les paramètres GitHub.
- Repo public = dex public.
- Sans token, tu peux utiliser **Exporter le JSON** dans les Réglages, puis remplacer `data/progress.json` dans ton repo à la main.
- Les noms français sont dans `data/names-fr.js` (source : PokéAPI). Un Pokémon absent de ce fichier s'affiche en anglais.

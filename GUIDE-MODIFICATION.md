# Guide de modification — Lèvre Rose by Naël

Ce guide est fait pour modifier le site **sans toucher** au HTML, au CSS ou au JavaScript.

Les deux seuls fichiers à éditer sont :

- `data/config.json` — numéro WhatsApp et textes principaux
- `data/produits.json` — liste des produits

Ouvrez-les avec un éditeur de texte simple (Bloc-notes, TextEdit, ou l’éditeur de fichiers de votre hébergeur). Enregistrez, puis rechargez la page.

Le site public est ici : `https://boxtech-cloud.github.io/levre-rose/`

## Modifier depuis github.com

Vous pouvez tout faire depuis le navigateur, sans installer de logiciel.

1. Ouvrez le dépôt `Boxtech-cloud/Levre-rose` sur github.com.
2. Pour changer un produit, ouvrez `data/produits.json`, cliquez sur le crayon **Edit**, modifiez le texte, puis cliquez sur **Commit changes**.
3. Pour ajouter une photo, ouvrez le dossier `images/produits/` ou `images/avant-apres/`, cliquez sur **Add file → Upload files**, déposez le fichier, puis **Commit changes**. Indiquez ensuite le chemin de la photo dans `data/produits.json`.
4. Attendez environ 1 minute. GitHub Pages met le site à jour tout seul. Rechargez `https://boxtech-cloud.github.io/levre-rose/`.

Gardez les guillemets et les virgules dans les fichiers JSON. Un oubli empêche la page de lire le catalogue.

---

## 1. Changer le numéro WhatsApp

1. Ouvrez `data/config.json`.
2. Repérez le bloc `whatsapp`.
3. Modifiez les deux lignes :
   - `numero` : chiffres uniquement, avec l’indicatif pays, **sans** `+` ni espaces
   - `affichage` : le numéro tel qu’il doit apparaître à l’écran

Exemple actuel :

```json
"whatsapp": {
  "numero": "237658454516",
  "affichage": "+237 6 58 45 45 16",
```

Exemple si le nouveau numéro est +237 6 00 00 00 00 :

```json
"numero": "237600000000",
"affichage": "+237 6 00 00 00 00",
```

4. Enregistrez le fichier.

Tous les boutons « Commander sur WhatsApp » utiliseront automatiquement le nouveau numéro.

---

## 2. Changer le prix

1. Ouvrez `data/produits.json`.
2. Trouvez le produit, par exemple `"nom": "Lèvre Rose"`.
3. Changez la ligne `"prix"`.

Exemple pour passer à 1 500 FCFA :

```json
"prix": 1500,
"devise": "FCFA",
```

N’écrivez pas d’espace ni de point dans le prix : `1500`, pas `1 500`. Le site affichera `1 500 FCFA` tout seul.

4. Enregistrez.

---

## 3. Changer une photo

### Photo principale d’un produit

1. Préparez une photo (JPG de préférence), idéalement moins de 500 Ko.
2. Déposez-la dans le dossier `images/produits/`.
   Exemple de nom : `levre-rose.jpg`
3. Dans `data/produits.json`, remplacez le bloc `photoPrincipale` par le chemin du fichier :

```json
"photoPrincipale": "images/produits/levre-rose.jpg",
```

C’est la méthode la plus simple. Le site affichera cette photo.

Si vous voulez aussi les versions légères déjà préparées (WebP / AVIF), gardez le format actuel avec `"base"` et `"widths"`. Dans ce cas, les fichiers doivent s’appeler comme aujourd’hui, par exemple `levre-rose-hero-800.jpg`.

### Photo de la galerie « Ils l’ont adopté »

1. Déposez la photo dans `images/galerie/`.
2. Ouvrez `data/config.json`.
3. Dans la liste `galerie`, ajoutez ou modifiez une ligne.

Pour une photo simple :

```json
{
  "src": "images/galerie/nouvelle-cliente.jpg",
  "alt": "Client Lèvre Rose, gros plan sur les lèvres"
}
```

Pour retirer une photo de la galerie, supprimez son bloc `{ ... }` dans cette liste.

---

## 4. Ajouter un produit

1. Déposez la photo du nouveau produit dans `images/produits/`.
2. Ouvrez `data/produits.json`.
3. Copiez le modèle ci-dessous **à l’intérieur** de la liste `produits`, après le produit déjà présent. Ajoutez une virgule après l’accolade fermante du produit précédent.

```json
{
  "produits": [
    {
      "id": "levre-rose",
      "actif": true,
      "nom": "Lèvre Rose",
      "sousTitre": "by Naël",
      "prix": 1000,
      "devise": "FCFA",
      "description": "La douceur qui sublime vos lèvres.",
      "badge": "",
      "photoPrincipale": "images/produits/levre-rose.jpg",
      "avantApres": []
    },
    {
      "id": "nouveau-baume",
      "actif": true,
      "nom": "Nouveau Baume",
      "sousTitre": "by Naël",
      "prix": 1500,
      "devise": "FCFA",
      "description": "Texte court du produit.",
      "badge": "Nouveau",
      "photoPrincipale": "images/produits/nouveau-baume.jpg",
      "avantApres": []
    }
  ]
}
```

Règles simples :

- `id` : un nom court, sans espace, unique (exemple : `baume-nuit`)
- `actif` : `true` pour afficher le produit, `false` pour le cacher
- `badge` : un petit mot facultatif (`"Nouveau"`). Laissez `""` s’il n’y en a pas
- `avantApres` : laissez `[]` si vous n’avez pas encore de photos avant / après

4. Enregistrez et rechargez la page. La grille produits se met à jour toute seule.

---

## 5. Modifier un produit

Dans `data/produits.json`, changez seulement les valeurs entre guillemets :

- `nom`
- `sousTitre`
- `prix`
- `devise`
- `description`
- `badge`
- `photoPrincipale`

Ne changez pas les noms des champs (`nom`, `prix`, etc.).

---

## 6. Retirer un produit

Deux possibilités :

**Le cacher sans l’effacer** (recommandé) :

```json
"actif": false,
```

**Le supprimer vraiment** : effacez tout le bloc du produit, de `{` jusqu’à `}`. Vérifiez qu’il ne reste pas de virgule en trop avant le `]` final.

Exemple correct avec un seul produit restant :

```json
{
  "produits": [
    {
      "id": "levre-rose",
      "actif": true,
      "nom": "Lèvre Rose",
      "sousTitre": "by Naël",
      "prix": 1000,
      "devise": "FCFA",
      "description": "La douceur qui sublime vos lèvres.",
      "badge": "",
      "photoPrincipale": "images/produits/levre-rose.jpg",
      "avantApres": []
    }
  ]
}
```

---

## 7. Photos avant / après

Le comparateur affiche les paires listées dans `avantApres`. Pour remplacer une photo, déposez le nouveau fichier et changez seulement le chemin.

1. Déposez deux photos dans `images/avant-apres/` :
   - `mon-produit-avant.jpg`
   - `mon-produit-apres.jpg`
2. Dans le produit concerné, remplissez `avantApres` :

```json
"avantApres": [
  {
    "avant": "images/avant-apres/mon-produit-avant.jpg",
    "apres": "images/avant-apres/mon-produit-apres.jpg"
  }
]
```

Vous pouvez ajouter plusieurs paires, l’une après l’autre, séparées par une virgule. Le site les fait défiler avec les boutons précédent / suivant. Les libellés restent **Avant** et **Après**.

Un chemin simple suffit : le site lit tout seul la largeur et la hauteur de la photo. Si `avantApres` est vide (`[]`), le site affiche un emplacement clairement indiqué, à remplir plus tard avec vos photos.

Deux affichages existent :

- sans champ `affichage`, ou `"affichage": "curseur"` : curseur glissant, pour deux photos cadrées de la même façon
- `"affichage": "cote"` : photos côte à côte sur ordinateur, et fondu Avant / Après sur téléphone. À utiliser quand l’avant et l’après sont deux photos distinctes, prises à des moments différents

Exemple pour une paire de portraits :

```json
{
  "affichage": "cote",
  "avant": "images/avant-apres/p10-avant.jpg",
  "apres": "images/avant-apres/p10-apres.jpg"
}
```

Paires actuellement branchées pour Lèvre Rose :

- `images/avant-apres/serie-1-avant.jpg` et `serie-1-apres.jpg` — grille d’origine, colonne de gauche (haut = avant, bas = après)
- `images/avant-apres/serie-2-avant.jpg` et `serie-2-apres.jpg` — grille d’origine, colonne de droite
- `images/avant-apres/paire-1-avant.jpg` et `paire-1-apres.jpg` — photo fournie `paire-1` (gauche = avant, droite = après)
- `images/avant-apres/paire-2-avant.jpg` et `paire-2-apres.jpg` — photo fournie `paire-2`
- `images/avant-apres/paire-3-avant.jpg` et `paire-3-apres.jpg` — photo fournie `paire-3`, bas recadré
- `images/avant-apres/p10-avant.jpg` et `p10-apres.jpg` — portraits distincts, affichage côte à côte
- `images/avant-apres/p11-avant.jpg` et `p11-apres.jpg` — portraits distincts, affichage côte à côte
- `images/avant-apres/p12-avant.jpg` et `p12-apres.jpg` — portraits distincts, affichage côte à côte

Les fichiers d’origine restent dans `images/sources/` si vous devez les reprendre.

---

## 8. Changer les textes principaux

Ouvrez `data/config.json`.

Vous pouvez modifier :

- `marque`
- `signature`
- `accroche`
- `textes.galerieTitre`
- `textes.commanderTitre`
- `textes.commanderTexte`
- `textes.precautionsTexte`
- `textes.fabricant`
- `textes.boutonCommander`

Gardez les guillemets et les virgules. Si un texte contient un guillemet, évitez-le ou remplacez-le par une apostrophe.

Le message WhatsApp se règle avec `messageModele`. Les mots entre accolades sont remplis automatiquement :

- `{nom}` → nom du produit
- `{prix}` → prix et devise
- `{quantite}` → quantité choisie sur la page
- `{ville}` → laisse un blanc (`…`) pour que la cliente écrive sa ville dans WhatsApp

---

## 9. Si la page ne se met pas à jour

1. Vérifiez que le fichier est bien enregistré.
2. Rechargez la page (parfois avec un rechargement forcé).
3. Si un produit a disparu, vérifiez les virgules et les accolades dans `data/produits.json`. Un oubli de virgule empêche la lecture du fichier.
4. Vérifiez que le chemin de la photo est exact, y compris les majuscules : `images/produits/levre-rose.jpg`.

En cas de doute, recopiez l’exemple de ce guide et changez seulement les textes, le prix et le nom de la photo.

# Lèvre Rose by Naël

Site vitrine statique, en français, pour le baume à lèvres **Lèvre Rose by Naël**. L’objectif est d’ouvrir une conversation WhatsApp avec un message prérempli.

Aucun serveur, aucune base de données, aucun tracker, aucun script tiers.

## Contenu utile

- `index.html` — page unique
- `data/config.json` — WhatsApp et textes
- `data/produits.json` — catalogue produits
- `GUIDE-MODIFICATION.md` — mode d’emploi pour ajouter, modifier ou retirer un produit
- `images/` — photos clientes et produit
- `fonts/` — polices auto-hébergées (Syne, Manrope)

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://127.0.0.1:8000`.

## Déploiement gratuit

Le site est 100 % statique. Il se publie tel quel, sans étape de compilation.

### Cloudflare Pages

1. Créez un projet Pages relié à ce dépôt.
2. Laissez la commande de build vide.
3. Indiquez le dossier de sortie `/` (racine du dépôt).
4. Déployez.

### GitHub Pages

Le site est publié depuis la branche `main` par le workflow `.github/workflows/pages.yml`.

Adresse publique : `https://levrerose.profitos.org/`

L’ancienne adresse `https://boxtech-cloud.github.io/Levre-rose/` redirige vers ce domaine une fois le domaine personnalisé actif.

Les chemins du site restent relatifs (`css/…`, `images/…`, `data/produits.json`, `fonts/…`). Les balises `canonical`, `og:url`, `og:image` et `twitter:image`, ainsi que `sitemap.xml`, utilisent l’adresse absolue `https://levrerose.profitos.org/`.

## Modifier un produit depuis github.com

1. Ouvrez le dépôt sur github.com.
2. Ouvrez `data/produits.json`.
3. Cliquez sur le crayon **Edit**.
4. Changez le prix, le nom, la description, ou le chemin d’une photo. Gardez les guillemets et les virgules.
5. Cliquez sur **Commit changes**.
6. Attendez environ 1 minute : GitHub Pages republie le site tout seul.

Pour ajouter une photo :

1. Dans le dépôt, ouvrez le dossier `images/produits/` ou `images/avant-apres/`.
2. Cliquez sur **Add file → Upload files**.
3. Déposez la photo, puis **Commit changes**.
4. Indiquez le chemin de cette photo dans `data/produits.json`, puis **Commit changes**.

Le détail des champs est dans `GUIDE-MODIFICATION.md`.

## Photos avant / après

Le comparateur lit les paires dans `data/produits.json` (`avantApres`). Six paires sont branchées :

- trois paires découpées dans `images/sources/paire-1.jpg`, `paire-2.jpg` et `paire-3.jpg` (gauche = avant, droite = après, trait blanc central retiré ; sur la paire 3, le bas a été recadré) ;
- trois paires `p10`, `p11` et `p12`, recadrées en carré sur le bas du visage (du nez au menton), avec les lèvres alignées. Elles utilisent le même curseur glissant que les trois premières paires. Les portraits entiers restent dans `images/sources/`.

Les libellés du comparateur sont **Avant** et **Après**. Pour remplacer une photo, changez le fichier et le chemin dans `data/produits.json`. Le détail est dans `GUIDE-MODIFICATION.md`.

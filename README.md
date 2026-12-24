# Site AJDSP Bâti Rénov

Site vitrine : carrelage et finitions d'intérieur, Villiers-sur-Marne. Même fonctionnement que le site du Cabinet de Lamballe (Eleventy + Pages CMS + OVH).

- **Modifier les textes et photos :** https://app.pagescms.org → dépôt `site-ajdsp`.
- **Version de test :** https://fl01020.github.io/site-ajdsp/, publiée sur GitHub Pages à chaque enregistrement, cachée de Google (`.github/workflows/deploy.yml`). Demande un dépôt public : tant qu'il est privé, cette publication est ignorée.
- **Site définitif :** onglet *Actions* → *Publier sur OVH* → *Run workflow*. Rien ne part sur OVH tout seul.
- **Revenir en arrière :** même bouton, en indiquant l'ancienne version (numéro de commit).
- **Contenus :** `src/_data/*.json` (pages et réglages), `src/prestations/*.md` (une page par prestation), `src/conseils/*.md` (articles), `src/chantiers/*.md` (une page par vrai chantier), photos dans `src/img/`.
- **Tester en local :** `npm install` puis `npm start` (http://localhost:8080).

## À compléter dans Pages CMS → Réglages

1. *E-mail qui reçoit les demandes de devis* (obligatoire : sans lui, la publication sur OVH s'arrête).
2. *Téléphone* : les boutons d'appel apparaissent dès qu'il est rempli.
3. *Assurance décennale* et *Médiateur de la consommation*.
4. Les vraies photos de chantier : décocher « Photo d'illustration » pour chacune. La page *Réalisations* apparaît seule à partir de 3 vraies photos ou chantiers.
5. *Délai de réponse* et *Devis gratuit* : seulement si l'entreprise s'y engage.

## Première mise en ligne sur OVH

1. Commander le domaine et un hébergement web OVH avec PHP, activer le certificat SSL.
2. Créer les 3 secrets GitHub (Settings → Secrets and variables → Actions) : `OVH_HOTE`, `OVH_UTILISATEUR`, `OVH_MOT_DE_PASSE`. Ne jamais les écrire dans un fichier.
3. Remplir *Adresse du site en ligne* dans les Réglages.
4. Lancer *Publier sur OVH*, puis envoyer une demande de devis d'essai avec une photo et vérifier sa réception (regarder aussi les indésirables).
5. Déclarer le site dans Google Search Console (plan du site : `/sitemap.xml`) et créer la fiche Google de l'entreprise.

## Formulaire de devis

`src/envoi-devis.njk` devient `envoi-devis.php` sur OVH. Il envoie la demande par e-mail avec 3 photos au plus, et bloque les robots et les envois répétés. Il ne fonctionne pas sur la version de test, qui n'a pas PHP.

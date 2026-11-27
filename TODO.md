# Africa Store — livrables

## 1. Interface mobile fidèle à la maquette — livré

- [x] L’application React Native utilise une navigation par onglets `Accueil`, `Caisse`, `Stock`, `Clients` et `Profil`.
- [x] L’interface reprend le langage visuel de la maquette : fond clair bleuté, cartes arrondies, cobalt comme action principale, montants en CFA et résumé de caisse lisible.
- [x] L’accueil affiche le nom de la boutique, le vendeur, le vendu du jour, le montant à recevoir, le stock faible et l’activité récente.

## 2. Boutique, produits et stock hors connexion — livré

- [x] Le vendeur peut définir le nom de la boutique et son prénom.
- [x] Le vendeur peut ajouter et modifier un produit avec photo locale ou URL, nom, catégorie, prix, stock et seuil d’alerte.
- [x] Les données sont enregistrées sur le téléphone avec `AsyncStorage` et restent consultables quand le réseau est indisponible.
- [x] Le stock faible et le stock épuisé sont visibles dans l’onglet Stock.

## 3. Panier et modes de vente — livré

- [x] Le vendeur peut ajouter des produits au panier et ajuster les quantités sans dépasser le stock disponible.
- [x] `Comptant` enregistre immédiatement la vente, décrémente le stock et augmente les recettes encaissées.
- [x] `Crédit` enregistre la vente, décrémente le stock et calcule ce qui est payé, ce qui est dû et ce qui reste.
- [x] `WhatsApp` prépare et ouvre un message de commande vers le numéro du client sans marquer la vente comme encaissée.
- [x] Après une vente, l’activité récente et les montants de la caisse sont recalculés.

## 4. Clients, dettes et relances — livré

- [x] Le vendeur peut créer et modifier un client avec nom et téléphone.
- [x] La fiche client affiche le total dû, le total payé et le restant.
- [x] Le bouton `Relancer` ouvre WhatsApp avec un message de paiement contextualisé.
- [x] Un paiement partiel ou total peut être enregistré sur un crédit et réduit le reste à payer.

## 5. Caisse du jour — livré

- [x] La caisse affiche recettes, dépenses, bénéfice et montant à recevoir pour le jour courant.
- [x] Une dépense peut être ajoutée avec libellé et montant.
- [x] Les indicateurs “vs hier” peuvent être affichés à partir des données disponibles sans inventer de chiffre serveur.

## 6. Persistance backend réelle et synchronisation — livré

- [x] Le backend Express/tRPC expose `sync.pull` et `sync.snapshot` avec validation des entrées.
- [x] Les tables Drizzle boutiques, produits, clients, ventes, lignes de vente et dépenses sont migrées dans la base gérée.
- [x] Une synchronisation réussie persiste les données dans MySQL dans une transaction ; une erreur réseau laisse les données locales intactes.
- [x] Le statut de synchronisation est visible et permet une relance manuelle.

## 7. Premium et identité

- [ ] Le Profil affiche l’état Premium et le badge `Humain Vérifié`.
- [ ] Le parcours Premium indique Flutterwave et les moyens Mobile Money / Carte, sans embarquer de clé dans l’application.
- [ ] Le parcours d’identité indique Smile ID, selfie vidéo et document officiel, avec état explicite “à configurer” quand les secrets runtime ne sont pas présents.

## 8. Vérification technique et livraison — livré

- [x] `pnpm db:push` crée ou met à jour le schéma géré.
- [x] `pnpm check` passe sans erreur TypeScript.
- [x] Les processus Metro et API sont déclarés via `webdev.config` et écoutent sur 8081 et 3000.
- [x] Le code est sauvegardé dans un dépôt GitHub privé séparé, car le dépôt canonique Mobile Dev reste géré par Manus.

## 9. APK Android via GitHub Actions — livré

- [x] Le workflow `.github/workflows/android-apk.yml` peut être lancé manuellement ou automatiquement sur `main` pour les changements applicatifs.
- [x] Le workflow installe les dépendances, génère le projet Android Expo, compile `app-release.apk` et publie l’APK comme artefact GitHub Actions pendant 30 jours.

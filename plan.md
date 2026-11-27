# Africa Store — plan d’implémentation

## Objectif

Livrer une application mobile React Native/Expo destinée aux petits commerces africains. L’application fonctionne d’abord sur le téléphone, même sans connexion, puis synchronise les données vers l’API Express/tRPC et la base MySQL gérée dès que le réseau est disponible.

## Périmètre de la première version

- Créer et personnaliser une boutique avec le nom du vendeur.
- Ajouter, modifier et supprimer des produits avec nom, catégorie, prix, stock, seuil d’alerte et photo locale ou URL.
- Gérer les clients et leur téléphone WhatsApp.
- Préparer un panier depuis le stock et finaliser une vente en Comptant, Crédit ou WhatsApp.
- Décrémenter le stock et mettre à jour la caisse pour Comptant et Crédit.
- Calculer les créances, paiements reçus et restes à payer.
- Ouvrir WhatsApp avec un message de commande ou de relance prérempli.
- Afficher la caisse du jour : recettes, dépenses, bénéfice et à recevoir.
- Afficher un profil Premium et le parcours de vérification avec des états d’intégration réels mais protégés par secrets pour Flutterwave et Smile ID.
- Synchroniser une copie complète du magasin vers le backend avec identifiant de boutique local, en conservant une utilisation hors connexion.

## Architecture technique

- **Mobile** : Expo Router, React Native, TypeScript, NativeWind et composants natifs ; navigation par onglets Accueil, Caisse, Stock, Clients et Profil.
- **État local** : `AsyncStorage` conserve le magasin et tous les événements métier sous une clé par boutique. Chaque action métier met à jour l’interface immédiatement.
- **Backend** : Express/tRPC sur le port géré 3000. La procédure `sync.snapshot` valide un snapshot zod et l’enregistre dans une transaction MySQL. `sync.pull` permet de récupérer la dernière copie serveur.
- **Données** : tables Drizzle `stores`, `products`, `customers`, `sales`, `sale_items` et `expenses`, avec identifiants UUID générés côté mobile pour éviter les collisions hors connexion.
- **Intégrations** : l’ouverture WhatsApp utilise `Linking` et un message encodé ; les adaptateurs Flutterwave et Smile ID sont préparés côté serveur et ne lisent leurs secrets qu’au runtime. Aucun secret n’est embarqué dans le bundle mobile.
- **Photos** : le produit conserve `photoUri`; l’image choisie localement est utilisable hors connexion et une URL publique peut aussi être collée pour la synchronisation multi-appareil.

## Structure du projet

- `app/(tabs)/` : les cinq espaces principaux et leur navigation.
- `components/` : cartes, boutons, badges, feuilles modales et composants réutilisables.
- `lib/store.tsx` : état local, seed de démonstration, actions métier, persistance et synchronisation.
- `shared/types.ts` : types de l’état de boutique partagés par mobile et serveur.
- `drizzle/schema.ts` : schéma durable MySQL.
- `server/db.ts` : accès et transaction de synchronisation.
- `server/routers.ts` : procédures tRPC de synchronisation, Premium et vérification.
- `assets/images/` : icônes natives et visuels du produit.

## Direction de design

### Styles considérés

- **Atelier cobalt organique** — probabilité 0,07. Cartes translucides, cobalt lumineux, ivoire chaud et accents corail rappelant la maquette.
- **Marché solaire** — probabilité 0,06. Jaune safran, vert feuille et typographie très expressive.
- **Comptoir monochrome** — probabilité 0,05. Noir, blanc et détails utilitaires façon caisse professionnelle.

### Style choisi : Atelier cobalt organique

- **Mouvement** : glassmorphism mobile doux inspiré des interfaces fintech africaines contemporaines, sans surcharge décorative.
- **Principes** : lisibilité en plein soleil, actions essentielles à portée du pouce, confiance par les chiffres, états réseau toujours compréhensibles.
- **Couleurs** : fond ivoire `#F7F9FC`, surfaces blanches légèrement bleutées, cobalt `#1769E0` pour l’action, bleu ciel pour les informations, vert menthe pour les recettes et corail pour les alertes. Le contraste reste élevé pour un usage quotidien.
- **Paradigme de mise en page** : en-tête compact avec identité boutique, cartes de synthèse asymétriques, liste d’activité verticale et onglets persistants ; les tableaux denses sont évités au profit de cartes scannables.
- **Signature** : pastilles d’icônes circulaires en dégradé léger, cartes aux bordures bleutées et ruban de statut de synchronisation “Hors ligne / Synchronisé”.
- **Interaction** : chaque bouton explique l’effet métier (“Encaisser”, “Créer le crédit”, “Relancer”), avec retour haptique et confirmation visuelle.
- **Animation** : transitions courtes et calmes (180–240 ms), aucun mouvement continu qui consomme la batterie ; le statut de synchronisation peut pulser une seule fois après une sauvegarde.
- **Typographie** : système sans-serif arrondi pour les titres, poids 700/800 pour les montants, 500/600 pour les libellés ; chiffres tabulaires quand disponibles.
- **Essence de marque** : la caisse simple et fiable du quartier, pensée pour vendre même quand Internet s’arrête. Personnalité : pragmatique, rassurante, ambitieuse.
- **Voix** : directe, humaine, jamais bancaire. Exemples : “Votre boutique avance, même hors connexion.” et “Relancez sans perdre la relation.”
- **Logo** : un sac de boutique minimal formé par deux arcs cobalt et une poignée, avec un point corail comme poignée de main.
- **Couleur propriétaire** : cobalt Africa Store `#1769E0`.

## Dépendances et contraintes

- Ne pas remplacer le starter mobile Expo.
- Garder les ports gérés 8081 (Metro) et 3000 (API).
- La base gérée est partagée entre développement et production : les actions de test doivent utiliser des données de boutique dédiées.
- Les clés Flutterwave et Smile ID doivent rester des secrets runtime ; la version livrée expose un statut “à configurer” tant qu’elles ne sont pas fournies.
- L’authentification Manus reste compatible avec le starter ; la synchronisation magasin utilise en plus une clé de boutique locale pour permettre le mode hors connexion avant connexion.

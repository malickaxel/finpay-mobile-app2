# Shadow Invest - Documentation Complète

## Vue d'ensemble

Le système Shadow Invest a été complètement repensé pour offrir une expérience plus flexible et puissante. Au lieu d'un système basé uniquement sur la localisation, vous pouvez maintenant créer plusieurs règles d'investissement automatique basées sur différents déclencheurs.

## Nouvelles Fonctionnalités

### 1. Système de Règles Multiple

Vous pouvez maintenant créer autant de règles Shadow Invest que vous le souhaitez. Chaque règle :
- Peut être activée ou désactivée individuellement
- A son propre nom personnalisé
- Suit ses propres déclenchements
- Est sauvegardée dans le stockage local du téléphone

### 2. Types de Règles

#### 🪙 **Petites Monnaies**
Investit automatiquement la "petite monnaie" après chaque transaction.

**Configuration :**
- **Seuil** : Montant à partir duquel considérer comme petite monnaie
  - Exemple : Si le seuil est 1000 FCFA et la transaction est 1234 FCFA
  - Résultat : 234 FCFA seront investis automatiquement

**Cas d'usage :**
- Arrondir chaque achat à la centaine supérieure
- Économiser sans y penser après chaque transaction

---

#### 📍 **Localisation**
Investit automatiquement quand vous entrez dans une zone géographique spécifique.

**Configuration :**
- **Nom du lieu** : Nom personnalisé (ex: "Restaurant favori", "Bureau")
- **Position** : Coordonnées GPS du centre
- **Rayon** : Distance de détection (par défaut 200m)
- **Mode d'investissement** :
  - *Petites monnaies* : Investit les petites monnaies de votre solde
  - *Montant fixe* : Investit un montant prédéfini

**Cas d'usage :**
- Investir chaque fois que vous allez au restaurant
- Économiser automatiquement quand vous êtes au bureau
- Créer des "zones d'épargne" personnalisées

**Fonctionnement :**
- Le système surveille votre position en arrière-plan
- Quand vous entrez dans la zone (rayon de 200m), vous recevez une notification
- Vous pouvez confirmer l'investissement directement depuis la notification

---

#### 💰 **Grosses Sommes**
Investit automatiquement une partie quand vous recevez une grosse somme d'argent.

**Configuration :**
- **Montant minimum** : Seuil pour considérer comme "grosse somme"
- **Montant à investir** : Combien investir quand déclenché

**Cas d'usage :**
- Investir 10% de chaque salaire reçu
- Épargner une partie des bonus ou primes
- Partager les grosses rentrées d'argent avec vos investissements

**Exemple :**
- Seuil : 50,000 FCFA
- Montant : 5,000 FCFA
- → Chaque fois que vous recevez ≥ 50k, investissez automatiquement 5k

---

#### 🌤️ **Climat**
Investit selon les conditions météorologiques.

**Configuration :**
- **Condition** :
  - ☀️ **Chaud** : Température au-dessus d'un seuil
  - ❄️ **Froid** : Température en-dessous d'un seuil
  - 🌧️ **Pluie** : Quand il pleut
- **Température seuil** : Pour les conditions chaud/froid (en °C)
- **Mode d'investissement** :
  - *Petites monnaies* : Investit les petites monnaies
  - *Montant fixe* : Investit un montant prédéfini

**Cas d'usage :**
- Investir les jours de pluie (vous sortez moins, dépensez moins)
- Économiser quand il fait très chaud
- Gamification de l'épargne avec la météo

**Note technique :**
- Utilise l'API OpenWeatherMap
- Vérifie la météo toutes les 30 minutes
- Fonctionne en arrière-plan

---

## Interface Utilisateur

### Carte Shadow Invest (Écran d'investissement)

La nouvelle carte affiche :
- **Toggle principal** : Activer/désactiver tout le système
- **Statistiques** :
  - Nombre de règles actives / totales
  - Déclenchements aujourd'hui
  - Total investi via Shadow Invest
- **Règles actives** : Aperçu des 3 premières règles actives
- **Actions** :
  - **Gérer les règles** : Ouvre l'écran de gestion
  - **Investir** : Investissement manuel Shadow

### Gestionnaire de Règles

Accès depuis le bouton "Gérer les règles" dans la carte Shadow Invest.

**Fonctionnalités :**
- ✅ Liste de toutes vos règles
- ➕ Créer une nouvelle règle
- ✏️ Modifier une règle existante
- 🗑️ Supprimer une règle
- 🔄 Activer/désactiver chaque règle individuellement
- 📊 Voir les statistiques de déclenchement

## Notifications Push

Quand une règle est déclenchée :
1. Vous recevez une notification push
2. Le message est personnalisé selon le type de règle
3. Messages motivants aléatoires pour encourager l'investissement
4. Cliquer sur la notification ouvre le formulaire d'investissement

**Messages motivants :**
- "Les petites économies font les grandes fortunes! 💰"
- "Vous êtes au bon endroit pour investir! 📍"
- "Belle entrée d'argent! Pensez à investir! 💸"
- "La météo est parfaite pour investir! ☀️"

## Architecture Technique

### Fichiers Créés/Modifiés

#### Types
- `types/shadowInvest.ts` - Définitions TypeScript pour toutes les règles

#### Composants
- `components/ShadowInvestCard.tsx` - Nouvelle carte Shadow Invest
- `components/ShadowInvestRulesManager.tsx` - Interface de gestion des règles

#### Services
- `services/shadowInvestMonitor.ts` - Surveillance et détection des déclenchements
- `services/weatherService.ts` - Service météo pour les règles climatiques

#### Contexte
- `contexts/DataContext.tsx` - Ajout de la gestion des règles au contexte

### Stockage

Les données sont sauvegardées dans AsyncStorage :
- `@finpay:shadowInvestRules` - Liste des règles
- `@finpay:shadowInvestEnabled` - État activé/désactivé global
- `@finpay:shadowInvest` - Anciens paramètres (rétrocompatibilité)

### Surveillance en Arrière-plan

#### Règles de Localisation
- Utilise `expo-location` avec `watchPositionAsync()`
- Vérifie la position toutes les 30 secondes OU tous les 50 mètres
- Se désactive automatiquement quand aucune règle de localisation n'est active

#### Règles Climatiques
- Vérifie la météo toutes les 30 minutes
- Utilise la position actuelle pour obtenir la météo locale
- Cache les données météo pour réduire les appels API

#### Cooldown des Notifications
- Empêche le spam de notifications
- Délai minimum entre deux notifications (configurable)
- Stocke le timestamp de la dernière notification

## Configuration Requise

### Permissions

L'application demande les permissions suivantes :

1. **Localisation** (pour les règles de localisation et climat)
   ```typescript
   await Location.requestForegroundPermissionsAsync()
   ```

2. **Notifications Push**
   ```typescript
   await Notifications.requestPermissionsAsync()
   ```

### Variables d'Environnement

Pour utiliser les règles climatiques avec des données réelles :

```env
EXPO_PUBLIC_OPENWEATHER_API_KEY=votre_clé_api_ici
```

**Obtenir une clé API :**
1. Créez un compte sur [OpenWeatherMap](https://openweathermap.org/api)
2. Générez une clé API gratuite
3. Ajoutez-la à votre fichier `.env`

**Note :** Sans clé API, le système utilise des données météo simulées pour le développement.

## Utilisation

### Créer une Nouvelle Règle

1. Ouvrez l'écran "Investir"
2. Dans la carte Shadow Invest, cliquez "Gérer les règles"
3. Cliquez sur "Nouvelle Règle"
4. Sélectionnez le type de règle
5. Configurez les paramètres
6. Donnez un nom personnalisé
7. Enregistrez

### Modifier une Règle

1. Ouvrez le gestionnaire de règles
2. Trouvez la règle à modifier
3. Cliquez sur "Modifier"
4. Changez les paramètres
5. Enregistrez

### Désactiver Temporairement

Vous pouvez désactiver une règle sans la supprimer :
- Toggle individuel sur chaque carte de règle
- La règle reste configurée mais ne se déclenchera pas

### Supprimer une Règle

1. Ouvrez le gestionnaire de règles
2. Trouvez la règle à supprimer
3. Cliquez sur "Supprimer"
4. Confirmez

## Exemples de Configuration

### Exemple 1 : Épargnant Quotidien

**Règle 1 - Petites Monnaies**
- Seuil : 1000 FCFA
- → Investit les centaines après chaque achat

**Règle 2 - Grosses Sommes**
- Montant minimum : 50,000 FCFA
- Investissement : 5,000 FCFA
- → 10% de chaque salaire

**Résultat :** Épargne passive quotidienne + investissement des revenus

---

### Exemple 2 : Investisseur Géolocalisé

**Règle 1 - Bureau**
- Lieu : Votre bureau
- Rayon : 200m
- Mode : Montant fixe (500 FCFA)
- → Investissez 500 FCFA chaque jour au travail

**Règle 2 - Salle de Sport**
- Lieu : Votre gym
- Rayon : 200m
- Mode : Petites monnaies
- → Récompensez-vous d'aller au gym!

**Résultat :** Habitudes d'investissement liées aux lieux

---

### Exemple 3 : Épargne Météo

**Règle 1 - Jours de Pluie**
- Condition : Pluie
- Mode : Montant fixe (1000 FCFA)
- → Vous sortez moins = économisez plus

**Règle 2 - Jours Chauds**
- Condition : Chaud
- Seuil : 35°C
- Mode : Petites monnaies
- → Climatisation = facture élevée = compensez!

**Résultat :** Gamification ludique de l'épargne

---

## Bonnes Pratiques

### 1. Commencez Petit
- Créez 1-2 règles au début
- Testez et ajustez avant d'en ajouter plus
- Augmentez progressivement les montants

### 2. Diversifiez les Déclencheurs
- Combinez différents types de règles
- Créez un système d'épargne complet
- Adaptez selon votre mode de vie

### 3. Surveillez les Statistiques
- Vérifiez régulièrement les déclenchements
- Ajustez les seuils si trop/pas assez fréquent
- Désactivez les règles peu utilisées

### 4. Nommez Clairement
- Utilisez des noms descriptifs
- Facilite la gestion de nombreuses règles
- "Resto midi" plutôt que "Règle 1"

### 5. Évitez les Doublons
- Ne créez pas de règles qui se chevauchent
- Risque de déclenchements multiples simultanés
- Gardez la logique simple

## Dépannage

### Les Notifications ne S'affichent Pas

**Solution :**
1. Vérifiez les permissions notifications dans les paramètres de l'app
2. Assurez-vous que Shadow Invest est activé (toggle principal)
3. Vérifiez que les règles sont activées individuellement

### La Localisation ne Fonctionne Pas

**Solution :**
1. Vérifiez les permissions de localisation
2. Activez le GPS sur votre téléphone
3. Assurez-vous d'avoir au moins une règle de localisation active

### La Météo est Incorrecte

**Solution :**
1. Vérifiez votre clé API OpenWeatherMap
2. Vérifiez votre connexion internet
3. En développement, les données sont simulées (c'est normal)

### Les Règles ne se Déclenchent Pas

**Checklist :**
- [ ] Shadow Invest global activé
- [ ] Règle individuelle activée
- [ ] Permissions accordées
- [ ] Conditions de déclenchement respectées
- [ ] Cooldown de notification passé

## Évolutions Futures Possibles

- 📅 Règles basées sur le calendrier (jours du mois, weekends)
- 💳 Règles basées sur les catégories de dépenses
- 🎯 Objectifs d'épargne liés aux règles
- 📈 Statistiques détaillées par règle
- 🔄 Import/export de règles
- 👥 Partage de règles entre utilisateurs
- 🤖 Suggestions AI de règles basées sur les habitudes

## Support

Pour toute question ou problème :
1. Consultez cette documentation
2. Vérifiez les permissions de l'app
3. Redémarrez l'application
4. Contactez le support technique

---

**Version :** 2.0
**Dernière mise à jour :** Décembre 2025

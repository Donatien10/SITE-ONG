# ONG Sainte Andrée - Application Web

## 🎯 Objectif
Application web complète pour l'ONG Sainte Andrée avec système de gestion des dons, bénévoles et contacts, interface d'administration sécurisée et base de données intégrée.

## 🌟 Fonctionnalités Principales

### 🎨 Site Public
- **Design moderne** avec couleurs orange (#FF6B35) et vert (#2E8B57)
- **Responsive** pour tous les appareils
- **Navigation fluide** avec effets de survol
- **Section Hero** avec titres animés
- **Présentation de l'ONG** avec statistiques
- **Section Missions** avec cartes interactives

### 💰 Système de Donations
- **Formulaire de donation** complet avec :
  - Montants prédéfinis (5 000, 10 000, 25 000, 50 000 FCFA)
  - Saisie libre de montant personnalisé
  - Don unique ou récurrent
  - Option don anonyme
  - Inscription newsletter
- **Validation en temps réel**
- **Confirmation par email** (simulation)
- **Sauvegarde dans la base de données**

### 🤝 Système de Bénévolat
- **Formulaire d'inscription** en 4 étapes :
  - Informations personnelles
  - Disponibilité et préférences
  - Compétences et expérience
  - Validation et soumission
- **Vérification du numéro ivoirien** (+225)
- **Processus de validation** par l'administrateur
- **Notification par email** (simulation)

### 📧 Système de Contact
- **Formulaire de contact** avec :
  - Nom, email, téléphone
  - Sujet et message
  - Validation côté client
- **Gestion des statuts** (Non lu, Lu, Répondu)
- **Système de réponse** intégré

### 🔐 Administration
- **Page de connexion sécurisée** :
  - Identifiant : admin
  - Mot de passe : admin2024
- **Tableau de bord** avec statistiques :
  - Total des donations
  - Nombre de bénévoles
  - Messages reçus
  - Graphiques d'évolution
- **Gestion complète** :
  - Voir les détails
  - Approuver/Rejeter
  - Supprimer des enregistrements
  - Répondre aux messages
- **Filtres et recherche** avancés
- **Export CSV** des données

## 🗄️ Base de Données

### Tables Créées

#### 1. Donations (14 champs)
- Informations personnelles (nom, email, téléphone, adresse)
- Détails du don (montant, type, fréquence)
- Préférences (anonyme, newsletter)
- Dates de création/mise à jour

#### 2. Bénévoles (15 champs)
- Informations personnelles complètes
- Disponibilité et préférences de mission
- Compétences et expérience
- Statut de validation

#### 3. Contacts (7 champs)
- Informations de contact
- Sujet et message
- Statut de traitement

## 📁 Structure du Projet

```
├── index.html              # Page d'accueil principale
├── css/
│   ├── style.css          # Styles principaux
│   └── admin.css          # Styles de l'administration
├── js/
│   ├── main.js            # JavaScript principal
│   └── admin.js           # JavaScript de l'administration
├── admin/
│   ├── login.html         # Page de connexion admin
│   └── dashboard.html     # Tableau de bord administrateur
├── donation.html          # Page de donation
├── volunteer.html         # Page d'inscription bénévole
└── README.md              # Documentation
```

## 🚀 Accès aux Pages

### Site Public
- **Accueil** : `/index.html`
- **Faire un don** : `/donation.html`
- **Devenir bénévole** : `/volunteer.html`
- **Administration** : `/admin/login.html`

### Administration
- **Connexion** : `/admin/login.html`
  - Identifiant : admin
  - Mot de passe : admin2024
- **Tableau de bord** : `/admin/dashboard.html`

## 🔧 Fonctionnalités d'Administration

### Gestion des Donations
- Voir la liste complète des donateurs
- Filtrer par nom, email, type de don
- Approuver les donations
- Exporter en CSV

### Gestion des Bénévoles
- Voir les candidatures
- Filtrer par statut (en attente/approuvé/rejeté)
- Approuver/Rejeter les candidats
- Voir les détails complets

### Gestion des Contacts
- Lire les messages reçus
- Marquer comme lu/non lu
- Répondre aux messages
- Supprimer les messages

## 📊 Export des Données

Toutes les sections permettent l'export des données au format CSV :
- **Donations** : Informations complètes des donateurs
- **Bénévoles** : Données des candidats
- **Contacts** : Messages et coordonnées

## 📱 Responsive Design

L'application est entièrement responsive et fonctionne sur :
- Ordinateurs de bureau
- Tablettes
- Smartphones

## 🎨 Design et UX

- **Couleurs de l'ONG** : Orange et vert
- **Typographie** : Inter (Google Fonts)
- **Icônes** : Font Awesome
- **Animations** : Effets de survol et transitions fluides
- **Accessibilité** : Structure HTML sémantique

## ⚠️ Limitations Techniques

### Notifications Email/WhatsApp
Le site étant statique, l'envoi d'emails et de messages WhatsApp nécessite des services externes :
- **Solution recommandée** : Consulter régulièrement l'interface d'administration
- **Alternative** : Utiliser des services tiers comme Zapier pour connecter la base de données

### Sécurité
- Authentification simple pour l'administration
- Recommandé : Ajouter une authentification plus robuste en production

## 🛠️ Technologies Utilisées

- **HTML5** : Structure sémantique
- **CSS3** : Styles modernes et animations
- **JavaScript** : Interactivité et gestion des données
- **RESTful API** : Gestion de la base de données
- **Chart.js** : Graphiques et statistiques
- **Font Awesome** : Icônes

## 📈 Prochaines Améliorations Recommandées

1. **Sécurité renforcée** : Authentification OAuth2
2. **Multilingue** : Support de plusieurs langues
3. **Blog/Actualités** : Section d'actualités de l'ONG
4. **Galerie photo** : Albums photos des missions
5. **Témoignages** : Section témoignages
6. **API Email** : Intégration d'un service d'email
7. **Statistiques avancées** : Plus de graphiques et analyses

## 🚀 Déploiement

Pour déployer le site :
1. Allez dans l'onglet **Publish**
2. Cliquez sur **Publier**
3. Le site sera accessible en ligne avec une URL fournie

---

**Dernière mise à jour** : Mars 2026
**Contact** : contact@ongsainteandree.org
**Téléphone** : +225 07 58 00 18 24
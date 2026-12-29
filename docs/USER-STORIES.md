# User Stories : De la Fonte

## Terminé (MVP complet)

### Epic : Suivi des séances

- **US1** ✅ : En tant qu'utilisateur, je veux enregistrer une série (exercice, type d'équipement, poids, répétitions, nombre de séries identiques, date) afin de garder une trace de ma séance.
- **US2** ✅ : En tant qu'utilisateur, je veux consulter l'historique de mes séries afin de suivre mon activité dans le temps.
- **US3** ✅ : En tant qu'utilisateur, je veux filtrer l'historique par exercice afin de voir l'évolution de mes performances sur un exercice précis.
- **US4** ✅ : En tant qu'utilisateur, je veux voir la fréquence d'utilisation de chaque exercice (nombre de séries et jours distincts), y compris par type d'équipement, afin d'identifier mes habitudes d'entraînement.
- **US5** ✅ : En tant qu'utilisateur, je veux corriger ou supprimer une série déjà enregistrée afin de rectifier une erreur de saisie.

### Epic : Cardio et suivi de séance

- **US10** ✅ : En tant qu'utilisateur, je veux enregistrer une séance de cardio (exercice, distance en km, durée en minutes, date) afin de suivre mes activités qui ne relèvent pas de la musculation.
- **US11** ✅ : En tant qu'utilisateur, je veux démarrer et terminer une séance afin que mes séries (muscu et cardio) soient regroupées et que je puisse suivre la durée réelle de mon entraînement.

### Epic : Visualisation et statistiques

- **US8** ✅ : En tant qu'utilisateur, je veux visualiser un graphique de progression du poids dans le temps, par exercice, afin de suivre ma progression visuellement.
- **US9** ✅ : En tant qu'utilisateur, je veux voir des statistiques globales (volume soulevé, répétitions au poids du corps, séances par semaine, exercice le plus pratiqué), y compris par type d'équipement, afin d'avoir une vue d'ensemble de mon activité.

### Epic : Identité visuelle

- **US12 (epic)** ✅ : En tant qu'utilisateur, je veux une interface visuelle cohérente et lisible (HUD néon cyberpunk pour le tableau de bord, terminal phosphore vert pour la saisie) afin que l'appli soit réellement utilisable au quotidien, pas seulement fonctionnelle.
  - **US12.1** ✅ : Design tokens (polices Orbitron/Chakra Petch/Share Tech Mono/VT323, palette néon, styles globaux)
  - **US12.2** ✅ : Dashboard HUD (header, indicateur de séance, tuiles de stats, historique), version mobile-first
  - **US12.3** ✅ : Style néon du graphique de progression (recharts)
  - **US12.4** ✅ : Modales terminal (formulaires de saisie muscu/cardio en modale, esthétique phosphore vert années 80)
  - **US12.5** ✅ : Transition "commutation d'écran" entre dashboard et modales

### Epic : Expérience mobile

- **US6** ✅ : En tant qu'utilisateur, je veux installer l'appli sur mon écran d'accueil afin d'y accéder comme une vraie appli.
  - Déployé sur GitHub Pages, installation confirmée sur téléphone réel.
- **US7** ✅ : En tant qu'utilisateur, je veux pouvoir enregistrer une série sans connexion réseau afin de l'utiliser à la salle où le signal est mauvais.
  - Mode hors ligne confirmé sur téléphone réel (mode avion).

**MVP complet.** Toutes les User Stories planifiées sont terminées et vérifiées concrètement (installation et mode hors ligne testés, pas seulement supposés).

## À prioriser (identifiées en cours de route, pas encore planifiées)

### Epic : Gamification, succès à débloquer

- **US13 (epic)** ✅ : En tant qu'utilisateur, je veux un profil (nom d'affichage, stats, succès débloqués visibles) afin de personnaliser mon expérience et visualiser ma progression de façon incarnée.
  - **US13.1** ✅ : Modèle Achievement et catalogue des 27 succès (5 personnages : coach, vétéran, haut du corps, bas du corps, mystère)
  - **US13.2** ✅ : Moteur de calcul des succès (dérivé, non stocké, testé — 10 types de déclencheurs)
  - **US13.3** ✅ : Profil minimal (nom d'affichage)
  - **US13.4** ✅ : UI profil et galerie de succès, avec identité visuelle propre distincte du style terminal
  - Illustrations des personnages restantes à produire (seul un croquis de Patrick, le vétéran, existe à ce stade) — architecture déjà prête à les recevoir sans changement de code (AchievementImage, fallback automatique)
  - Conception : journal, points 15-16, 24-25, 33-35

### Epic : Catalogue d'exercices

- **US14** ✅ : En tant qu'utilisateur, je veux choisir mon exercice dans un catalogue filtrable par partie du corps (avec une option "Autre" personnalisée) afin d'enrichir mes statistiques sans perdre la liberté de saisie.
  - Conception détaillée : journal, point 33

### Epic : Programmes de séance

- **US15 (epic)** ✅ : En tant qu'utilisateur, je veux créer des programmes de séance et les lancer autant de fois que je veux afin de gagner du temps à la salle et de garder l'historique de mes performances.
  - **US15.1** ✅ : Modèle et stockage des programmes (répétitions, temps d'effort et repos facultatifs)
  - **US15.2** ✅ : Création et modification d'un programme dans l'app
  - **US15.3** ✅ : Lancement et déroulé d'un programme (formulaire prérempli avec la dernière performance, durée des séries)
  - **US15.4** ✅ : Chrono effort / repos
  - **US15.5** ✅ : Historique par séance, avec filtre par programme et écart avec la fois précédente
- **US16** ✅ : En tant qu'utilisateur, je veux ajouter du cardio à mes programmes, y compris un circuit (ex : 21-15-9-5) avec la liste de ses exercices, afin que ma séance complète se lance d'un seul bouton.
- **US17** ✅ : En tant qu'utilisateur, je veux un son différent pour l'effort, le repos et la fin des séries, avec un décompte 3, 2, 1, afin de suivre ma séance sans regarder l'écran.

### Epic : Navigation

- **US18** ✅ : En tant qu'utilisateur, je veux des pages séparées pour la séance, l'historique et le profil afin de ne plus scroller pour trouver ce que je cherche.

### Epic : Données

- **US19** ✅ : En tant qu'utilisateur, je veux exporter et importer mes données afin de ne pas perdre mon historique si je change de téléphone.

## Backlog V2 (hors périmètre proche)

- Détection automatique de record personnel (PR)
- Objectifs par exercice (ex : atteindre un poids cible)
- Export CSV de l'historique
- Synchronisation multi-appareils (nécessite un backend et une authentification)
- Notifications/rappels, widget écran d'accueil
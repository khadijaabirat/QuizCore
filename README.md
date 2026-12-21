# QuizCore

API REST de gestion des évaluations pédagogiques (projet EdTech).  
QuizCore permet aux formateurs de gérer des classes, inviter des apprenants, créer des quiz (QCM + réponses libres), et aux apprenants de passer les quiz et consulter leurs résultats.

> Première phase : backend uniquement (NestJS / TypeScript), API REST sécurisée.

## Contexte (brief)

- Travail individuel — 35 h (5 jours)
- Assignation : 21/12/2026
- Deadline : 25/12/2026 à 23:59
- Livrables : dépôt GitHub, planification Jira, diagramme UML, API NestJS documentée

## Stack technique

- **Node.js** + **TypeScript**
- **NestJS** (architecture modulaire, controllers/services/providers, DI)
- **MongoDB** + **Mongoose** (prévu pour la persistance)
- **JWT** (authentification, prévu)
- **class-validator / ValidationPipe** (validation DTO, prévu)
- **Swagger / OpenAPI** (documentation API, prévu)
- **Vitest** (tests unitaires / e2e)

## Prérequis

- Node.js (recommandé : v20+)
- npm
- MongoDB (local ou distant)

## Installation

```bash
npm install
```

## Configuration

1. Copier le fichier d'exemple d'environnement :

```bash
cp .env.example .env
```

Sous PowerShell :

```powershell
Copy-Item .env.example .env
```

2. Renseigner les variables dans `.env` :

| Variable | Description | Exemple |
|---|---|---|
| `PORT` | Port HTTP du serveur | `3000` |
| `MONGO_URI` | URI de connexion MongoDB | `mongodb://localhost:27017/quizcore` |
| `JWT_SECRET` | Secret de signature JWT | `une_chaine_longue_et_aleatoire` |
| `JWT_EXPIRES_IN` | Durée de validité du token | `1d` |
| `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` | (Optionnel) Télémétrie NestJS Observe | voir `AGENTS.md` |

> Ne jamais commiter le fichier `.env` (secrets).

## Lancement

```bash
# développement (watch)
npm run start:dev

# développement
npm run start

# production (après build)
npm run build
npm run start:prod
```

L'API écoute par défaut sur `http://localhost:3000` (ou `PORT`).

## Tests

```bash
# tests unitaires
npm run test

# tests e2e
npm run test:e2e

# couverture
npm run test:cov
```

## Scripts utiles

- `npm run lint` — lint (oxlint)
- `npm run format` — formatage Prettier
- `npm run build` — compilation TypeScript

## Architecture (prévue)

Organisation modulaire NestJS (responsabilités séparées) :

- `AuthModule` / `UsersModule` : inscription, connexion JWT, profil, rôles
- `ClassesModule` : classes et membres
- `InvitationsModule` : invitations internes (en attente / acceptée / refusée)
- `QuizzesModule` / `QuestionsModule` : quiz, questions QCM/Explain, publication
- `AttemptsModule` : tentatives et soumission des réponses
- `GradingModule` : correction automatique QCM, notation Explain, calcul du score final

Structure actuelle (scaffold) :

```text
src/
  main.ts
  app.module.ts
  app.controller.ts
  app.service.ts
```

## Documentation API (Swagger)

La documentation OpenAPI/Swagger sera exposée une fois le module Swagger configuré (ex. `/api/docs`).  
Les endpoints principaux à couvrir : authentification, classes, invitations, quiz/questions, tentatives, correction/résultats.

## Modélisation

- Diagramme de classes UML : `quiz.drawio` (à la racine du dépôt)

## Règles métier clés (rappel)

- 2 rôles : **Formateur** et **Apprenant** (email unique, mot de passe haché)
- Invitations internes uniquement (pas d'email/lien externe) ; 1 invitation en attente max par couple classe/apprenant ; pas de doublon d'inscription
- Quiz : brouillon/publié/clôturé ; au moins 1 question valide avant publication ; contenu figé après publication
- QCM : correction automatique, score exact (ensemble exact, pas de point partiel)
- Questions Explain : correction manuelle par le formateur (note dans le barème + commentaire optionnel)
- Tentative unique par apprenant et par quiz ; résultats visibles après correction complète

## Auteur

- Khadija Abirat

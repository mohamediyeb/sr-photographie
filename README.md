# SR PHOTOGRAPHIE - Portfolio Platform

Une plateforme de portfolio moderne et dynamique pour photographe professionnel, construite avec **Next.js** et **AWS Amplify Gen 2**. Ce projet intègre une architecture serverless complète avec un pipeline CI/CD automatisé pour la gestion des coûts et le déploiement continu.

## 🏗 Architecture Technique

### Vue d'ensemble
L'application utilise une architecture Jamstack moderne hébergée sur AWS.
- **Frontend** : Next.js (Server Side Rendering & Static Generation).
- **Backend** : AWS Amplify Gen 2 (Infrastructure as Code via CDK).
- **Data** : API GraphQL (AppSync) connectée à une base NoSQL (DynamoDB).
- **Storage** : S3 pour le stockage des photos haute résolution.
- **Auth** : Amazon Cognito pour l'administration.

### 🛠 Stack Technologique

| Couche | Technologie | Description |
|--------|-------------|-------------|
| **Frontend** | [Next.js 14](https://nextjs.org/) | App Router, React Server Components. |
| **Langage** | [TypeScript](https://www.typescriptlang.org/) | Typage statique robuste. |
| **Style** | [Tailwind CSS](https://tailwindcss.com/) | Design Utility-first et Responsive. |
| **Icons** | [Lucide React](https://lucide.dev/) | Bibliothèque d'icônes légère. |
| **Cloud** | [AWS Amplify Gen 2](https://docs.amplify.aws/) | Framework Fullstack & Hébergement. |
| **Infra as Code** | [AWS CDK](https://aws.amazon.com/cdk/) | Définition de l'infrastructure en TypeScript. |
| **API** | AWS AppSync | API GraphQL temps réel et sécurisée. |
| **Database** | Amazon DynamoDB | Base de données NoSQL serverless. |
| **CI/CD** | GitHub Actions | Pipelines d'automatisation. |

---

## 🚀 DevOps & CI/CD Pipelines

Ce projet utilise une approche **GitOps** avancée pour gérer le cycle de vie de l'application et **optimiser les coûts cloud**.

### 1. Authentification Sécurisée (OIDC)
Plus de clés d'accès longue durée. GitHub Actions s'authentifie directement auprès d'AWS via **OpenID Connect (OIDC)** en assumant un rôle IAM spécifique (`GitHubDeployRole`) avec des permissions de moindre privilège.

### 2. Workflows GitHub Actions

#### 🔄 Pipeline : `CI/CD Production` (`ci-cd.yml`)
- **Déclencheur :** Push sur la branche `main`.
- **Actions :**
  1.  **Build & Lint :** Vérifie la qualité du code.
  2.  **Generate Config :** Génère les fichiers de configuration Amplify nécessaires.
  3.  **Deploy :** Déploie automatiquement les mises à jour sur l'environnement de production AWS.

#### 💰 Pipeline : `Manage AWS Resources` (`aws-resources.yml`)
Ce workflow manuel permet de contrôler les coûts de l'infrastructure "On-Demand".
- **Déclencheur :** Manuel (`workflow_dispatch`).
- **Options :**
  - **`destroy`** : Supprime TOUTES les ressources AWS (Compute, Database, Storage S3) pour arrêter la facturation. *Note: Les buckets S3 sont configurés avec `RemovalPolicy.DESTROY` pour assurer un nettoyage total.*
  - **`deploy`** : Reconstruit l'infrastructure complète à partir de zéro en quelques minutes.

---

## 📂 Structure des Données (Schema)

Le modèle de données (`amplify/data/resource.ts`) est conçu pour gérer à la fois le contenu du site et les galeries clients.

- **`SiteConfig`** : Configuration dynamique des textes (Hero, About, Contact).
- **`PortfolioSection`** : Gestion des catégories de services (Mariage, Corporate, etc.).
- **`Album`** : Galeries photos. Supporte les albums publics (Portfolio) et privés (Clients avec mot de passe).
- **`Photo`** : Entités photos liées aux albums, stockées sur S3.


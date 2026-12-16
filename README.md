# End-to-end DevOps project: Node.js + Redis, from tests to Kubernetes

**English summary** · Spring 2026 DevOps course, ECE Paris · Axel Thoumyre, Valentine Mellone, Adam Jouini

A small Node.js/Express REST API backed by Redis, taken through the full DevOps lifecycle:

| Stage | What we did | Tools |
|---|---|---|
| Application | REST API (`POST /user`, `GET /user/:username`) with a `/health` endpoint | Node.js 20, Express, Redis |
| Testing | 9 automated tests (5 unit, 4 API) | Mocha, Chai, Chai-HTTP |
| CI/CD | Test suite runs on every push and pull request, with a Redis service container | GitHub Actions |
| Infrastructure as Code | Rocky Linux 8 VM provisioned automatically | Vagrant, Ansible |
| Containerisation | Image published on [Docker Hub](https://hub.docker.com/r/axelthoumyre/devops-webapp), multi-container setup | Docker, Docker Compose |
| Orchestration | Deployment with 2 replicas, Redis and web services | Kubernetes (Minikube), kubectl |

Screenshots of every stage are in [`image/`](image). The detailed documentation below is in French.

---

# Projet DevOps — Printemps 2026

Un projet DevOps complet couvrant tout le cycle de vie d'une application web : du développement et des tests à l'intégration continue, en passant par l'infrastructure as code, la conteneurisation et l'orchestration avec Kubernetes.

**Auteurs :** Axel THOUMYRE, Valentine MELLONE, Adam JOUINI
**Groupe :** Gr3 — ECE Paris 2027
**Cours :** DevOps — Printemps 2026
**Date limite :** 25 avril 2026

---

## Table des matières

1. [Présentation](#présentation)
2. [Structure du projet](#structure-du-projet)
3. [Prérequis](#prérequis)
4. [Partie 1 — Application web](#partie-1--application-web)
5. [Partie 2 — Pipeline CI/CD](#partie-2--pipeline-cicd)
6. [Partie 3 — Infrastructure as Code](#partie-3--infrastructure-as-code)
7. [Partie 4 — Conteneurisation avec Docker](#partie-4--conteneurisation-avec-docker)
8. [Partie 5 — Déploiement avec Kubernetes](#partie-5--déploiement-avec-kubernetes)
9. [Liens utiles](#liens-utiles)
10. [Auteurs](#auteurs)

---

## Présentation

Ce projet implémente une application web Node.js avec une API REST adossée à une base Redis, et intègre toute la chaîne d'outils DevOps :

- **Application web** — Node.js + Express + Redis, avec une API REST et un endpoint de health check
- **Tests automatisés** — 9 tests unitaires et API avec Mocha, Chai et Chai-HTTP
- **Pipeline CI/CD** — GitHub Actions exécute la suite de tests à chaque push
- **Infrastructure as Code** — une VM Rocky Linux 8 provisionnée avec Vagrant et Ansible
- **Conteneurisation** — image Docker publiée sur Docker Hub, avec un setup Docker Compose
- **Orchestration** — déploiement sur un cluster Kubernetes local via Minikube avec 2 replicas

---

## Structure du projet

```
DevOps_project_ece_spring_2026/
├── .github/workflows/
│   └── ci.yml                  # Pipeline CI/CD GitHub Actions
├── webapp/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── user.js         # Logique métier utilisateur
│   │   ├── routes/
│   │   │   └── user.js         # Routes REST API
│   │   ├── dbClient.js         # Connexion Redis
│   │   └── index.js            # Point d'entrée du serveur Express
│   ├── test/
│   │   ├── user.controller.js  # Tests unitaires
│   │   └── user.router.js      # Tests API
│   ├── Dockerfile              # Définition de l'image Docker
│   ├── docker-compose.yml      # Orchestration multi-conteneurs
│   ├── .dockerignore
│   └── package.json
├── iac/
│   ├── Vagrantfile             # Définition de la VM
│   └── playbooks/
│       └── run.yml             # Playbook Ansible de provisioning
├── k8s/
│   ├── redis-deployment.yaml   # Deployment + Service Redis
│   └── webapp-deployment.yaml  # Deployment + Service NodePort Webapp
├── image/                      # Captures d'écran
└── README.md
```

---

## Prérequis

Installer les outils suivants avant de lancer le projet :

- [Node.js](https://nodejs.org/) (v20+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Vagrant](https://www.vagrantup.com/) et [VirtualBox](https://www.virtualbox.org/)
- [Minikube](https://minikube.sigs.k8s.io/) et [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Git](https://git-scm.com/)

---

## Partie 1 — Application web

Une application web Node.js construite avec Express, utilisant Redis comme base de stockage pour une API utilisateur simple.

### Fonctionnalités

- Page d'accueil affichant un message de bienvenue
- `GET /health` — endpoint de health check renvoyant `{"status":"ok"}`
- `POST /user` — crée un nouvel utilisateur
- `GET /user/:username` — récupère un utilisateur par son nom
- 9 tests automatisés (5 tests unitaires sur le contrôleur + 4 tests API sur le routeur)

### Installation et exécution

```powershell
# Démarrer Redis
docker run -d --name redis -p 6379:6379 redis

# Installer les dépendances et lancer l'app
cd webapp
npm install
npm start
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

### Lancer les tests

```powershell
cd webapp
npm test
```

**Sortie terminal montrant les 9 tests qui passent :**

![Tests qui passent](image/01-tests-passing.jpg)

**Page d'accueil de l'application :**

![Page d'accueil](image/02-app-homepage.jpg)

**Endpoint health :**

![Endpoint health](image/03-app-health.jpg)

---

## Partie 2 — Pipeline CI/CD

Un workflow GitHub Actions exécute automatiquement les tests à chaque push et pull request sur la branche `main`. Redis est lancé en tant que service container pour que les tests puissent se connecter à une vraie base de données.

Le pipeline est défini dans [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

### Étapes du pipeline

1. Checkout du repository
2. Installation de Node.js 20
3. Installation des dépendances (`npm install`)
4. Exécution de la suite de tests complète (`npm test`)

**Pipeline GitHub Actions exécuté avec succès :**

![Pipeline GitHub Actions](image/04-github-actions.jpg)

---

## Partie 3 — Infrastructure as Code

Une machine virtuelle Rocky Linux 8 est provisionnée avec Vagrant et configurée avec Ansible. Le playbook installe Node.js, Redis, l'application, et exécute un health check pour confirmer que tout fonctionne.

### Ce que fait le playbook Ansible

1. Installe les dépendances système (`curl`, `gcc-c++`, `make`)
2. Ajoute le repository NodeSource et installe Node.js 20
3. Installe et démarre Redis
4. Installe les dépendances npm de l'application
5. Démarre l'application Node.js en arrière-plan
6. Effectue un health check HTTP sur `/health`

### Comment lancer

```powershell
cd iac
vagrant up
```

Le premier lancement prend quelques minutes (démarrage de la VM + installation des paquets). L'application est ensuite accessible sur [http://localhost:3000](http://localhost:3000) grâce au port forwarding.

> **Note :** en raison d'une incompatibilité connue entre VirtualBox 7.2 et les Guest Additions de la box `generic/rocky8`, le Vagrantfile utilise les provisioners `file` + `shell` plutôt que les synced folders. Le code de l'application est copié dans la VM et Ansible est installé puis exécuté en local sur la VM.

> **Note :** après le premier `vagrant up`, il peut être nécessaire d'ouvrir le port 3000 dans le pare-feu de la VM :
> ```bash
> vagrant ssh
> sudo firewall-cmd --permanent --add-port=3000/tcp
> sudo firewall-cmd --reload
> exit
> ```

### Commandes Vagrant utiles

```powershell
vagrant status       # Vérifier le statut de la VM
vagrant halt         # Arrêter la VM
vagrant destroy -f   # Détruire la VM
vagrant provision    # Relancer le provisioning
```

**Provisioning Vagrant terminé avec succès (PLAY RECAP Ansible) :**

![Provisioning Vagrant terminé](image/05-vagrant-up.jpg)

**Health check Ansible confirmant que l'application répond :**

![Health check Ansible](image/06-vagrant-health-check.jpg)

**Application accessible depuis le navigateur via la VM Vagrant :**

![Application via Vagrant](image/07-app-via-vagrant.jpg)

---

## Partie 4 — Conteneurisation avec Docker

L'application est packagée en tant qu'image Docker et publiée sur Docker Hub. Un fichier `docker-compose.yml` permet de lancer facilement l'application avec Redis en une seule commande.

### Image Docker

Disponible sur Docker Hub : **[axelthoumyre/devops-webapp](https://hub.docker.com/r/axelthoumyre/devops-webapp)**

### Construire l'image localement

```powershell
cd webapp
docker build -t devops-webapp .
```

### Récupérer et lancer l'image depuis Docker Hub

```powershell
docker pull axelthoumyre/devops-webapp:latest
docker run -d -p 3000:3000 --link redis:redis -e REDIS_HOST=redis axelthoumyre/devops-webapp
```

### Lancer la stack complète avec Docker Compose

```powershell
cd webapp
docker compose up -d
```

Ceci démarre deux services :
- **redis** sur le port 6379 (avec un volume persistant pour les données)
- **webapp** sur le port 3000, connecté à Redis via le réseau interne Docker Compose

Arrêt et nettoyage :

```powershell
docker compose down
```

**Construction réussie de l'image Docker :**

![Docker build](image/08-docker-build.jpg)

**Image publiée sur Docker Hub :**

![Docker Hub](image/09-docker-hub.jpg)

**Conteneurs Docker Compose en cours d'exécution :**

![Docker Compose en cours](image/10-docker-compose-ps.jpg)

**Application accessible via Docker Compose :**

![Application via Docker](image/11-app-via-docker.jpg)

---

## Partie 5 — Déploiement avec Kubernetes

L'application est déployée sur un cluster Kubernetes local via Minikube. Le setup utilise deux manifestes : un pour Redis et un pour l'application web (mise à l'échelle sur 2 replicas et exposée via un service NodePort).

### Démarrer le cluster

```powershell
minikube start --driver=docker
```

### Appliquer les manifestes

```powershell
cd k8s
kubectl apply -f redis-deployment.yaml
kubectl apply -f webapp-deployment.yaml
```

### Vérifier

```powershell
kubectl get pods
kubectl get services
```

Sortie attendue : 1 pod Redis + 2 pods webapp, tous à l'état `Running`.

### Accéder à l'application

```powershell
minikube service webapp
```

Ceci ouvre un tunnel et lance l'application dans le navigateur.

### Nettoyer

```powershell
kubectl delete -f webapp-deployment.yaml
kubectl delete -f redis-deployment.yaml
minikube stop
```

**Pods Kubernetes en cours d'exécution (1 Redis + 2 replicas webapp) :**

![Pods Kubernetes](image/12-kubectl-get-pods.jpg)

**Services Kubernetes exposés :**

![Services Kubernetes](image/13-kubectl-get-services.jpg)

**Application accessible via le tunnel Minikube :**

![Application via Kubernetes](image/14-app-via-k8s.jpg)

---

## Liens utiles

- **Repository GitHub :** privé — accès donné à l'enseignant
- **Image Docker Hub :** [https://hub.docker.com/r/axelthoumyre/devops-webapp](https://hub.docker.com/r/axelthoumyre/devops-webapp)
- **Pipeline CI/CD :** voir l'onglet *Actions* sur GitHub

---

## Auteurs

| Nom | Rôle |
| --- | --- |
| Axel THOUMYRE | Développeur |
| Valentine MELLONE | Développeuse |
| Adam JOUINI | Développeur |

**Groupe :** Gr3 — ECE Paris 2027
**Année académique :** 2025–2026

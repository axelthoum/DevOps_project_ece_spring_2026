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

> 📸 **Capture à ajouter :** `image/01-tests-passing.png` — sortie terminal montrant les 9 tests qui passent.

> 📸 **Capture à ajouter :** `image/02-app-homepage.png` — la page d'accueil dans le navigateur à l'adresse `http://localhost:3000`.

> 📸 **Capture à ajouter :** `image/03-app-health.png` — l'endpoint health à l'adresse `http://localhost:3000/health`.

![Tests qui passent](image/01-tests-passing.png)

![Page d'accueil](image/02-app-homepage.png)

![Endpoint health](image/03-app-health.png)

---

## Partie 2 — Pipeline CI/CD

Un workflow GitHub Actions exécute automatiquement les tests à chaque push et pull request sur la branche `main`. Redis est lancé en tant que service container pour que les tests puissent se connecter à une vraie base de données.

Le pipeline est défini dans [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

### Étapes du pipeline

1. Checkout du repository
2. Installation de Node.js 20
3. Installation des dépendances (`npm install`)
4. Exécution de la suite de tests complète (`npm test`)

> 📸 **Capture à ajouter :** `image/04-github-actions.png` — l'onglet Actions sur GitHub montrant un pipeline réussi (coche verte).

![Pipeline GitHub Actions](image/04-github-actions.png)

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

> 📸 **Capture à ajouter :** `image/05-vagrant-up.png` — terminal montrant la fin de `vagrant up` avec le PLAY RECAP Ansible (11 ok, 0 failed).

> 📸 **Capture à ajouter :** `image/06-vagrant-health-check.png` — sortie de la tâche Ansible "Health check" affichant `{'status': 'ok'}`.

> 📸 **Capture à ajouter :** `image/07-app-via-vagrant.png` — l'application tournant dans le navigateur via la VM Vagrant sur le port 3000.

![Provisioning Vagrant terminé](image/05-vagrant-up.png)

![Health check Ansible](image/06-vagrant-health-check.png)

![Application via Vagrant](image/07-app-via-vagrant.png)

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

> 📸 **Capture à ajouter :** `image/08-docker-build.png` — terminal montrant un `docker build` réussi.

> 📸 **Capture à ajouter :** `image/09-docker-hub.png` — la page Docker Hub affichant l'image publiée.

> 📸 **Capture à ajouter :** `image/10-docker-compose-ps.png` — `docker compose ps` montrant les deux conteneurs Up.

> 📸 **Capture à ajouter :** `image/11-app-via-docker.png` — l'application tournant dans le navigateur sur le port 3000 via Docker Compose.

![Docker build](image/08-docker-build.png)

![Docker Hub](image/09-docker-hub.png)

![Docker Compose en cours](image/10-docker-compose-ps.png)

![Application via Docker](image/11-app-via-docker.png)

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

> 📸 **Capture à ajouter :** `image/12-kubectl-get-pods.png` — `kubectl get pods` montrant les 3 pods à l'état `Running`.

> 📸 **Capture à ajouter :** `image/13-kubectl-get-services.png` — `kubectl get services` affichant les services Redis ClusterIP et webapp NodePort.

> 📸 **Capture à ajouter :** `image/14-app-via-k8s.png` — l'application tournant dans le navigateur via le tunnel Minikube.

![Pods Kubernetes](image/12-kubectl-get-pods.png)

![Services Kubernetes](image/13-kubectl-get-services.png)

![Application via Kubernetes](image/14-app-via-k8s.png)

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

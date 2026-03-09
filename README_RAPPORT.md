# Rapport de Projet - Plateforme de Reservation de Stades

## 1. Contexte et objectifs
Ce projet propose une plateforme web de reservation de stades de football avec trois profils principaux:
- Joueur: recherche de stades, reservation, suivi des demandes.
- Proprietaire (Owner): gestion des reservations de ses complexes (manuel ou auto-confirmation).
- Administrateur: gestion globale (utilisateurs, stades, supervision).

### Objectifs metier
- Digitaliser le processus de reservation.
- Eviter les conflits de disponibilite (double reservation sur le meme creneau).
- Offrir une experience fluide avec notifications temps reel.
- Integrer un paiement Stripe avant confirmation de reservation.
- Envoyer automatiquement une confirmation par email avec QR code.

---

## 2. Architecture de l'application
Le systeme suit une architecture client-serveur:

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Base de donnees: MongoDB (Mongoose)
- Temps reel: Socket.IO
- Media: Cloudinary
- Paiement: Stripe Checkout
- Notifications email: Nodemailer

### 2.1 Vue logique
- Client React consomme les APIs REST (`/api/...`).
- Serveur Express orchestre authentification, logique metier, validations, transactions, paiements.
- MongoDB stocke les entites (users, stadiums, reservations).
- Socket.IO diffuse les changements de statut en temps reel.

### 2.2 Separation par couches
- **Routes**: mapping HTTP -> controleurs.
- **Controllers**: logique metier.
- **Models**: schemas Mongoose.
- **Middleware**: auth/roles (Admin/Owner/User), upload, auth optionnelle.
- **Libs**: DB, cloudinary, stripe, mailer, utils JWT.

---

## 3. Technologies utilisees

### Frontend
- React 19
- React Router
- Axios
- Tailwind CSS
- Framer Motion
- React Hot Toast
- React Leaflet + OpenStreetMap (cartes gratuites)
- React QR Code

### Backend
- Express 5
- Mongoose
- JSON Web Token
- Cookie-parser, CORS
- Multer (upload)
- Cloudinary
- Socket.IO
- Stripe SDK
- Nodemailer
- QRCode (generation image QR cote serveur)

### Outils et environnement
- Vite (build frontend)
- dotenv (.env)
- Node.js runtime

---

## 4. Modele de donnees (resume)

### User
- Identite: fullName, email, password, role
- Contact: phone, city
- Profil: image

### Stadium
- Infos: name, city, address, image
- Prix: pricePerHour
- Capacite terrain: numTer
- Geolocalisation: latitude, longitude
- Owner (reference User)

### Reservation
- Reference user ou guest
- stadium, date, timeSlot
- numPlayers
- status: pending / confirmed / cancelled / rejected
- paymentSessionId (Stripe)

---

## 5. Fonctionnalites principales

### 5.1 Authentification et roles
- Signup/login/logout via JWT cookie.
- Middlewares de protection par role (`adminRoute`, `ownerRouter`, `protectedRoute`, `optionalAuth`).

### 5.2 Gestion des stades
- CRUD stade (admin).
- Affectation owner.
- Upload image Cloudinary.
- Selection localisation exacte via carte OpenStreetMap.

### 5.3 Recherche et filtrage
- Filtres dynamiques: nom, ville, prix min/max.
- Liste de villes chargee depuis la base (endpoint distinct `cities`).

### 5.4 Reservation
- Selection date/heure.
- Controle des conflits.
- Statut automatique ou manuel selon configuration owner.
- QR visible pour les reservations cote profil.

### 5.5 Paiement Stripe (nouveau flow)
- Creation session Checkout avant reservation.
- Redirection Stripe.
- Verification serveur du `session_id` apres retour.
- Reservation creee seulement si paiement `paid`.

### 5.6 Email transactionnel
- Envoi automatique apres reservation payee.
- Template HTML stylise.
- Piece jointe QR code de reservation.

### 5.7 Temps reel
- Emission d'evenements Socket.IO:
  - `newReservation`
  - `reservationConfirmedOrCancelled`
  - `reservationStatusChanged`
  - `autoReserveChanged`
- Mise a jour instantanee UI (owner/admin/player).

---

## 6. Transactions et coherence des donnees

Des transactions MongoDB (session Mongoose) sont utilisees sur les operations critiques:
- `reserver`
- `reserverAsGuest`
- verification paiement Stripe puis creation reservation

### Pourquoi
- Garantir l'atomicite (verification capacite + insertion reservation).
- Eviter les etats incoherents en cas d'erreur intermediaire.

### Gestion de concurrence
- Verification du nombre de reservations confirmees vs `numTer`.
- Blocage reservation si slot complet.
- Verification anti-duplication (pending/confirmed pour user/guest).

---

## 7. API (extraits)

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/check`

### Stadium
- `GET /api/stadium` (filtres: name, city, minPrice, maxPrice)
- `GET /api/stadium/cities`
- `GET /api/stadium/:id`
- `POST /api/stadium` (admin)
- `PUT /api/stadium/:id` (admin)
- `DELETE /api/stadium/:id` (admin)

### Reservation / Paiement
- `POST /api/stadium/payment/create-session`
- `POST /api/stadium/payment/verify-session`
- `POST /api/stadium/reserver` (legacy)
- `POST /api/stadium/reserver-guest` (legacy)

### Admin
- gestion utilisateurs et reservations globales

### Owner
- validation/rejet reservations
- dashboard analytics

---

## 8. Securite

- JWT en cookie `httpOnly`.
- Segmentation des droits par middlewares role.
- Validation de base des inputs metier (dates, doublons, capacite).
- Paiement valide cote serveur (pas de confiance front).
- Separation des secrets en variables d'environnement.

### Bonnes pratiques recommandees
- Rotation reguliere des cles Stripe/SMTP.
- Hash robust password deja gere via model (bcrypt).
- Ajouter rate limiting + helmet + sanitization avancee.

---

## 9. Observabilite et exploitation

- Logs backend des erreurs critiques.
- Build front produit dans `server/dist` pour deploiement monolithique.
- Variables `.env` pour config cloud/paiement/email.

---

## 10. Scalabilite, sharding et performance

### 10.1 Etat actuel
- Base MongoDB standard (single replica ou instance locale selon env).
- Application temps reel via un serveur Socket.IO unique.

### 10.2 Strategie de sharding (proposee)
Pour monter en charge (grand volume de reservations):

1. **Sharding MongoDB**
- Collection prioritaire: `reservations`.
- Cle de shard candidate: `{ stadium: 1, date: 1 }`.
- Avantage: repartition naturelle par complexe et jour.

2. **Indexes recommandes**
- `reservations`: `(stadium, date, timeSlot, status)`
- `reservations`: `(user, date, timeSlot)`
- `stadiums`: `(city, name, pricePerHour)`

3. **Socket.IO horizontal**
- Ajouter adaptateur Redis pour multi-instances Node.
- Sticky sessions via load balancer.

4. **Cache**
- Redis pour lecture frequente (cities, disponibilites courantes, stats dashboard).

### 10.3 Transactions en environnement shard
- Transactions MongoDB multi-documents restent possibles.
- Recommandation: limiter le nombre de documents impactes et garder des transactions courtes.

---

## 11. Limites actuelles

- Certaines parties legacy coexistent avec le nouveau flow paiement.
- La robustesse des validations peut etre encore renforcee (schema validation plus stricte).
- Gestion centralisee d'erreurs perfectible (middleware global uniforme).

---

## 12. Roadmap

- Webhook Stripe pour confirmation asynchrone robuste.
- PDF ticket/QR telechargeable.
- Audit log admin/owner.
- Tests automatisees (unitaires + integration + e2e).
- Monitoring (APM, traces, metriques).

---

## 13. Conclusion
Ce projet fournit une base solide et moderne pour la reservation de stades:
- architecture claire,
- experience utilisateur riche,
- paiements securises,
- mises a jour temps reel,
- mecanismes de coherence transactionnelle.

Il est pret pour une evolution progressive vers une architecture hautement scalable (sharding + Redis + multi-instances).

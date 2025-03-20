# Tests des Endpoints de Gestion des Utilisateurs

Ce document contient des exemples de requêtes et réponses pour tester les endpoints de gestion des utilisateurs.

## Pré-requis

Pour toutes ces requêtes, vous devez être authentifié avec un token JWT valide. Certaines routes nécessitent des privilèges superadmin.

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 1. Lister tous les utilisateurs (Superadmin)

**Endpoint:** `GET /users`

### Requête Simple

```http
GET /users
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Requête avec Filtrage

```http
GET /users?is_superadmin=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Réponse Attendue (Succès)

```json
[
  {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "is_superadmin": true,
    "created_at": "2023-06-15T10:00:00.000Z",
    "updated_at": "2023-06-15T10:00:00.000Z"
  },
  {
    "id": 2,
    "username": "utilisateur1",
    "email": "utilisateur1@example.com",
    "is_superadmin": false,
    "created_at": "2023-06-16T11:30:00.000Z",
    "updated_at": "2023-06-16T11:30:00.000Z"
  }
]
```

### Réponse Attendue (Erreur - Non Superadmin)

```json
{
  "message": "Access denied. Superadmin privileges required."
}
```

## 2. Récupérer un utilisateur spécifique (Authentifié)

**Endpoint:** `GET /users/:id`

### Requête

```http
GET /users/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Réponse Attendue (Succès)

```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "is_superadmin": true,
    "created_at": "2023-06-15T10:00:00.000Z",
    "updated_at": "2023-06-15T10:00:00.000Z"
  },
  "roles": [
    {
      "id": 1,
      "name": "admin",
      "description": "Administrateur avec tous les droits"
    }
  ],
  "permissions": ["users:create", "users:read", "users:update", "users:delete"]
}
```

### Réponse Attendue (Erreur - Utilisateur non trouvé)

```json
{
  "message": "User not found"
}
```

## 3. Mettre à jour un utilisateur (Authentifié)

**Endpoint:** `PUT /users/:id`

### Requête

```http
PUT /users/2
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "username": "utilisateurModifie",
  "email": "utilisateur.modifie@example.com"
}
```

### Réponse Attendue (Succès)

```json
{
  "id": 2,
  "username": "utilisateurModifie",
  "email": "utilisateur.modifie@example.com",
  "is_superadmin": false,
  "created_at": "2023-06-16T11:30:00.000Z",
  "updated_at": "2023-06-17T09:45:00.000Z"
}
```

### Réponse Attendue (Erreur - Utilisateur non trouvé)

```json
{
  "message": "User not found"
}
```

## 4. Supprimer un utilisateur (Authentifié)

**Endpoint:** `DELETE /users/:id`

### Requête

```http
DELETE /users/2
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Réponse Attendue (Succès)

```json
{
  "message": "User deleted successfully"
}
```

### Réponse Attendue (Erreur - Utilisateur non trouvé)

```json
{
  "message": "User not found"
}
```

## 5. Gestion du statut utilisateur (Superadmin)

### 5.1 Inactiver un utilisateur

**Endpoint:** `PUT /users/:id/inactivate`

#### Requête

```http
PUT /users/2/inactivate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Réponse Attendue (Succès)

```json
{
  "message": "User inactivated successfully"
}
```

#### Réponse Attendue (Erreur - Non Superadmin)

```json
{
  "message": "Access denied. Superadmin privileges required."
}
```

### 5.2 Activer un utilisateur

**Endpoint:** `PUT /users/:id/activate`

#### Requête

```http
PUT /users/2/activate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Réponse Attendue (Succès)

```json
{
  "message": "User activated successfully"
}
```

#### Réponse Attendue (Erreur - Non Superadmin)

```json
{
  "message": "Access denied. Superadmin privileges required."
}
```

### 5.3 Archiver un utilisateur

**Endpoint:** `PUT /users/:id/archive`

#### Requête

```http
PUT /users/2/archive
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Réponse Attendue (Succès)

```json
{
  "message": "User archived successfully"
}
```

#### Réponse Attendue (Erreur - Non Superadmin)

```json
{
  "message": "Access denied. Superadmin privileges required."
}
```

## 6. Mettre à jour le mot de passe d'un utilisateur (Authentifié)

**Endpoint:** `PUT /users/:id/password`

### Requête

```http
PUT /users/1/password
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "currentPassword": "ancienMotDePasse",
  "newPassword": "nouveauMotDePasse"
}
```

### Réponse Attendue (Succès)

```json
{
  "message": "Password updated successfully"
}
```

### Réponse Attendue (Erreur - Mot de passe actuel incorrect)

```json
{
  "message": "Current password is incorrect"
}
```

## Comment Tester

Pour tester ces endpoints, vous pouvez suivre cet ordre:

1. Créer un utilisateur avec les endpoints d'authentification
2. Se connecter avec l'utilisateur créé
3. Tester les routes accessibles aux utilisateurs authentifiés:
   - Récupérer les détails d'un utilisateur
   - Mettre à jour un utilisateur
   - Supprimer un utilisateur
   - Mettre à jour le mot de passe
4. Se connecter en tant que superadmin
5. Tester les routes superadmin:
   - Lister tous les utilisateurs
   - Inactiver/Activer/Archiver des utilisateurs
   - Gérer les rôles des utilisateurs

Chaque endpoint peut être testé indépendamment, mais assurez-vous d'avoir:

- Un utilisateur valide dans la base de données
- Un token d'authentification valide
- Des privilèges superadmin pour les opérations qui le nécessitent

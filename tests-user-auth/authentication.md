# Authentication Tests

## Signup Tests

### Test Case 1: Successful User Signup

- **Endpoint**: POST /auth/signup
- **Description**: Test successful user registration with valid data
- **Request Body**:

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test123!"
}
```

- **Expected Response**:
  - Status: 201
  - Response should include:
    - JWT token (with userId, isSuperAdmin, and roles)
    - User object (id, username, email, is_superadmin, is_active)
    - User roles
    - User permissions

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "is_superadmin": false,
    "is_active": "active"
  },
  "roles": [
    {
      "id": 1,
      "name": "user",
      "description": "Standard user role"
    }
  ],
  "permissions": ["users:read"]
}
```

### Test Case 2: Duplicate Email Signup

- **Endpoint**: POST /auth/signup
- **Description**: Test signup with existing email
- **Request Body**:

```json
{
  "username": "newuser",
  "email": "existing@example.com",
  "password": "Test123!"
}
```

- **Expected Response**:
  - Status: 400
  - Message: "Email already in use"

### Test Case 3: Duplicate Username Signup

- **Endpoint**: POST /auth/signup
- **Description**: Test signup with existing username
- **Request Body**:

```json
{
  "username": "existinguser",
  "email": "new@example.com",
  "password": "Test123!"
}
```

- **Expected Response**:
  - Status: 400
  - Message: "Username already in use"

## Login Tests

### Test Case 1: Successful Login

- **Endpoint**: POST /auth/login
- **Description**: Test successful login with valid credentials
- **Request Body**:

```json
{
  "email": "test@example.com",
  "password": "Test123!"
}
```

- **Expected Response**:
  - Status: 200
  - Response should include:
    - JWT token (with userId, isSuperAdmin, and roles)
    - User object (id, username, email, is_superadmin)
    - User roles
    - User permissions

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "is_superadmin": false
  },
  "roles": [
    {
      "id": 1,
      "name": "user",
      "description": "Standard user role"
    }
  ],
  "permissions": ["users:read"]
}
```

### Test Case 2: Invalid Credentials

- **Endpoint**: POST /auth/login
- **Description**: Test login with incorrect password
- **Request Body**:

```json
{
  "email": "test@example.com",
  "password": "WrongPassword"
}
```

- **Expected Response**:
  - Status: 400
  - Message: "Invalid credentials"

### Test Case 3: Inactive User Login

- **Endpoint**: POST /auth/login
- **Description**: Test login with inactive user account
- **Request Body**:

```json
{
  "email": "inactive@example.com",
  "password": "Test123!"
}
```

- **Expected Response**:
  - Status: 400
  - Message: "User is not active"

## Logout Tests

### Test Case 1: Successful Logout

- **Endpoint**: POST /auth/logout
- **Description**: Test successful user logout
- **Headers**:
  - Authorization: Bearer {valid_token}
- **Expected Response**:
  - Status: 200
  - Message: "Logged out successfully"

### Test Case 2: Logout Without Token

- **Endpoint**: POST /auth/logout
- **Description**: Test logout without providing token
- **Headers**: None
- **Expected Response**:
  - Status: 200
  - Message: "Logged out successfully"

### Test Case 3: Logout With Invalid Token

- **Endpoint**: POST /auth/logout
- **Description**: Test logout with invalid token
- **Headers**:
  - Authorization: Bearer invalid_token
- **Expected Response**:
  - Status: 200
  - Message: "Logged out successfully"

## Token Validation Tests

### Test Case 1: Access Protected Route With Valid Token

- **Endpoint**: GET /users
- **Description**: Test accessing protected route with valid token
- **Headers**:
  - Authorization: Bearer {valid_token}
- **Expected Response**:
  - Status: 200
  - Response should include list of users

### Test Case 2: Access Protected Route With Invalid Token

- **Endpoint**: GET /users
- **Description**: Test accessing protected route with invalid token
- **Headers**:
  - Authorization: Bearer invalid_token
- **Expected Response**:
  - Status: 401
  - Message: "Invalid token"

### Test Case 3: Access Protected Route With Expired Token

- **Endpoint**: GET /users
- **Description**: Test accessing protected route with expired token
- **Headers**:
  - Authorization: Bearer {expired_token}
- **Expected Response**:
  - Status: 401
  - Message: "Token expired"

### Test Case 4: Access Superadmin Route Without Superadmin Privileges

- **Endpoint**: GET /users
- **Description**: Test accessing superadmin route without superadmin privileges
- **Headers**:
  - Authorization: Bearer {valid_token_without_superadmin}
- **Expected Response**:
  - Status: 403
  - Message: "Access denied. Superadmin privileges required."

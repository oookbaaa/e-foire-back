# Role Management Tests

## Assign Role Tests

### Test Case 1: Assign Role to User (Superadmin)

- **Endpoint**: POST /users/{user_id}/roles
- **Description**: Test assigning a role to a user
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 200
  - Message: "Role assigned successfully"

### Test Case 2: Assign Role to Non-existent User (Superadmin)

- **Endpoint**: POST /users/999999/roles
- **Description**: Test assigning role to non-existent user
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 404
  - Message: "User or role not found"

### Test Case 3: Assign Non-existent Role (Superadmin)

- **Endpoint**: POST /users/{user_id}/roles
- **Description**: Test assigning non-existent role
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 999999
}
```

- **Expected Response**:
  - Status: 404
  - Message: "User or role not found"

## Remove Role Tests

### Test Case 1: Remove Role from User (Superadmin)

- **Endpoint**: DELETE /users/{user_id}/roles
- **Description**: Test removing a role from a user
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 200
  - Message: "Role removed successfully"

### Test Case 2: Remove Role from Non-existent User (Superadmin)

- **Endpoint**: DELETE /users/999999/roles
- **Description**: Test removing role from non-existent user
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 404
  - Message: "User or role not found"

### Test Case 3: Remove Non-existent Role (Superadmin)

- **Endpoint**: DELETE /users/{user_id}/roles
- **Description**: Test removing non-existent role
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{
  "roleId": 999999
}
```

- **Expected Response**:
  - Status: 404
  - Message: "User or role not found"

## Role Validation Tests

### Test Case 1: Assign Role Without Role ID

- **Endpoint**: POST /users/{user_id}/roles
- **Description**: Test assigning role without role ID
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{}
```

- **Expected Response**:
  - Status: 400
  - Validation errors array

### Test Case 2: Remove Role Without Role ID

- **Endpoint**: DELETE /users/{user_id}/roles
- **Description**: Test removing role without role ID
- **Headers**:
  - Authorization: Bearer {valid_superadmin_token}
- **Request Body**:

```json
{}
```

- **Expected Response**:
  - Status: 400
  - Validation errors array

## Role Access Control Tests

### Test Case 1: Assign Role Without Superadmin Privileges

- **Endpoint**: POST /users/{user_id}/roles
- **Description**: Test assigning role without superadmin privileges
- **Headers**:
  - Authorization: Bearer {valid_token_without_superadmin}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 403
  - Message: "Access denied. Superadmin privileges required."

### Test Case 2: Remove Role Without Superadmin Privileges

- **Endpoint**: DELETE /users/{user_id}/roles
- **Description**: Test removing role without superadmin privileges
- **Headers**:
  - Authorization: Bearer {valid_token_without_superadmin}
- **Request Body**:

```json
{
  "roleId": 1
}
```

- **Expected Response**:
  - Status: 403
  - Message: "Access denied. Superadmin privileges required."

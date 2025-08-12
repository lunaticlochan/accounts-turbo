# Debt Management API Documentation

## Overview
The Debt Management API provides endpoints to manage debt records and transactions. It supports full CRUD operations for both debt records (people) and their associated transactions.

## Base URL
```
http://localhost:3000/debt
```

## Debt Records Endpoints

### Create Debt Record
```
POST /debt/records
```
Creates a new debt record for a person.

**Request Body:**
```json
{
  "personName": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Debt record created successfully",
  "data": {
    "id": 1,
    "personName": "John Doe",
    "totalBorrowed": 0,
    "totalReturned": 0,
    "remaining": 0,
    "transactions": [],
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T10:00:00Z"
  }
}
```

### Get All Debt Records
```
GET /debt/records
```
Retrieves all debt records with their transactions.

**Response:**
```json
{
  "success": true,
  "message": "Debt records retrieved successfully",
  "data": [
    {
      "id": 1,
      "personName": "John Doe",
      "totalBorrowed": 1000,
      "totalReturned": 300,
      "remaining": 700,
      "transactions": [...],
      "createdAt": "2025-01-15T10:00:00Z",
      "updatedAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

### Get Debt Record by ID
```
GET /debt/records/:id
```
Retrieves a specific debt record with its transactions.

### Update Debt Record
```
PATCH /debt/records/:id
```
Updates a debt record (currently only person name).

**Request Body:**
```json
{
  "personName": "Jane Doe"
}
```

### Delete Debt Record
```
DELETE /debt/records/:id
```
Deletes a debt record and all associated transactions.

## Debt Transactions Endpoints

### Create Debt Transaction
```
POST /debt/transactions
```
Creates a new transaction for a debt record.

**Request Body:**
```json
{
  "debtRecordId": 1,
  "type": "borrowed",
  "amount": 500,
  "description": "Emergency loan",
  "date": "2025-01-15"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Debt transaction created successfully",
  "data": {
    "id": 1,
    "debtRecordId": 1,
    "type": "borrowed",
    "amount": 500,
    "description": "Emergency loan",
    "date": "2025-01-15",
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T10:00:00Z"
  }
}
```

### Get All Transactions
```
GET /debt/transactions
GET /debt/transactions?debtRecordId=1
```
Retrieves all transactions or transactions for a specific debt record.

### Update Transaction
```
PATCH /debt/transactions/:id
```
Updates a transaction. Automatically recalculates debt record totals.

### Delete Transaction
```
DELETE /debt/transactions/:id
```
Deletes a transaction. Automatically recalculates debt record totals.

## Summary Endpoint

### Get Debt Summary
```
GET /debt/summary
```
Retrieves overall debt statistics.

**Response:**
```json
{
  "success": true,
  "message": "Debt summary retrieved successfully",
  "data": {
    "totalOutstandingDebt": 1200,
    "totalBorrowed": 2000,
    "totalReturned": 800,
    "activeDebts": 3,
    "totalPeople": 5
  }
}
```

## Data Types

### Transaction Types
- `borrowed`: Money lent to the person
- `returned`: Money returned by the person

## Features

1. **Automatic Calculations**: When transactions are added, updated, or deleted, the debt record totals are automatically recalculated.

2. **Cascading Deletes**: When a debt record is deleted, all associated transactions are also deleted.

3. **Data Validation**: All inputs are validated for required fields, data types, and constraints.

4. **Error Handling**: Comprehensive error handling with descriptive error messages.

5. **Relationships**: Proper foreign key relationships between debt records and transactions.

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad Request (validation errors)
- 404: Not Found
- 500: Internal Server Error

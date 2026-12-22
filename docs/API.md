# ReturnWise REST API contract

Front end: React + Vite (this folder). Back end: a separate Java + Spring Boot + Spring Data JPA + MySQL project that you write.

## Switching from mock data
Create `.env.local` next to `package.json`, then restart `npm run dev`:

    VITE_USE_MOCK=false

The browser calls `http://localhost:5173/api/...` and Vite forwards it to `http://localhost:8080`. You don't need CORS for this.
The switch applies to every endpoint at once. Until `GET /api/purchases` and `GET /api/repairs` both work, the app shows a load error.

## Conventions
- JSON in and out, except the invoice upload (multipart) and download (the file).
- Field names are camelCase, which Jackson produces from Java records by default.
- Dates are `"yyyy-MM-dd"` strings (`LocalDate`).
- Money is a JSON number in rupees (`BigDecimal`).
- `id` and `productId` may be numbers (`Long`). The front end converts them to strings.
- `returnStatus` is `null`, `"requested"`, `"picked_up"`, `"received"`, `"refund_processing"` or `"refunded"`.

Errors use any 4xx or 5xx status with this body. `message` is shown to the user.

```json
{ "message": "Delivery date can't be before purchase date." }
```

| Status | Use for |
|---|---|
| 200 | successful read or update |
| 201 | purchase or repair created (return the saved object) |
| 400 | validation failed |
| 401 / 403 | not signed in / not allowed |
| 404 | no such record, or it belongs to someone else |
| 409 | return status change that isn't allowed |
| 413 / 415 | file too large / wrong file type |

## Authentication
Login is mock only for now (`src/services/authService.js`) and protects nothing. When these endpoints work, set `VITE_USE_MOCK_AUTH=false`.

Use Spring Security with a server session in an HttpOnly cookie. The React app stores no token and no password.

| Method | Path | Request | Response |
|---|---|---|---|
| GET | /api/auth/me | | 200 User, or 401 |
| POST | /api/auth/register | `{"fullName","email","mobile","password"}` | 201 User, and sign the user in |
| POST | /api/auth/login | `{"email","password","remember"}` | 200 User, or 401 |
| POST | /api/auth/forgot-password | `{"email"}` | 200 `{}` |
| POST | /api/auth/logout | | 204 |

User:

```json
{ "name": "Asha Rao", "email": "asha@example.com" }
```

Example register request:

```json
{ "fullName": "Asha Rao", "email": "asha@example.com", "mobile": "9876543210", "password": "example-only-Pass1" }
```

Server rules:
- Hash passwords with `BCryptPasswordEncoder`. Never log or return them.
- Email must be unique (409 with a `message` if taken). Repeat every form check on the server.
- A wrong email and a wrong password give the same 401 message.
- `forgot-password` answers 200 whether or not the account exists. Reset tokens must be random, single-use and short-lived. The page where the user sets the new password still needs building.
- Limit repeated login and reset attempts.
- `remember: true` should use Spring Security's remember-me cookie.
- CSRF: `GET /api/auth/me` must set the `XSRF-TOKEN` cookie even when it returns 401, so that login can send it back. Spring Security loads the token lazily, so read it in that request.
- Password reset by email also needs Spring Mail.
- Google sign-in is a button only. Later, use Spring Security OAuth2 Client.

The `User` entity needs id, fullName, email (unique), mobile and passwordHash. Purchases, repairs and preferences belong to a user.

## Endpoints

| # | Method | Path | Purpose |
|---|---|---|---|
| 1 | GET | /api/purchases | list the user's purchases |
| 2 | POST | /api/purchases | add a purchase |
| 3 | POST | /api/purchases/{id}/return-request | start a return |
| 4 | POST | /api/purchases/{id}/invoice | upload an invoice |
| 5 | GET | /api/purchases/{id}/invoice/file | preview the invoice |
| 6 | POST | /api/purchases/{id}/eligibility | preliminary warranty check |
| 7 | GET | /api/repairs | list repairs |
| 8 | POST | /api/repairs | log a repair |
| 9 | GET | /api/preferences | read settings |
| 10 | PUT | /api/preferences | save settings |

Search, filters, sorting, dashboard counts, return and refund tracking and warranty status are all worked out in the browser from 1 and 7. They need no endpoints of their own.

### 1. GET /api/purchases
Response 200 is an array of Purchase. Return `[]` when there are none.

```json
[
  {
    "id": 1,
    "name": "Halo X5 smartphone",
    "brand": "Auron",
    "model": "HX5 256 GB",
    "category": "Smartphones",
    "retailer": "Cartnest",
    "price": 54999,
    "purchaseDate": "2026-12-11",
    "deliveredDate": "2026-12-13",
    "returnDeadline": "2026-12-23",
    "warrantyStart": "2026-12-13",
    "warrantyEnd": "2027-12-13",
    "serial": "AU1-8929",
    "returnStatus": null,
    "invoice": {
      "number": "INV-20437",
      "fileName": "halo-x5.pdf",
      "type": "application/pdf",
      "url": "/api/purchases/1/invoice/file"
    },
    "policy": {
      "covers": ["Manufacturing defects in parts and workmanship"],
      "excludes": ["Water or liquid damage", "Accidental drops and cracked screens"]
    }
  }
]
```

`invoice` is `null` when none is attached. `policy` must list both arrays. `category` is one of `Smartphones`, `Laptops`, `Headphones`, `Appliances`, `Clothing`, `Accessories`.

### 2. POST /api/purchases
Request:

```json
{
  "name": "Wireless mouse",
  "brand": "Nimbus",
  "model": "M1",
  "category": "Accessories",
  "retailer": "Cartnest",
  "price": 999,
  "purchaseDate": "2026-12-14",
  "deliveredDate": "2026-12-16",
  "returnWindowDays": 7,
  "warrantyMonths": 12
}
```

The server calculates:
- `returnDeadline = deliveredDate.plusDays(returnWindowDays)`
- `warrantyStart = deliveredDate`
- `warrantyEnd = deliveredDate.plusMonths(warrantyMonths)`
- `serial = "Not recorded"`, `returnStatus = null`, `invoice = null`, and a default `policy`

Response 201: the saved Purchase, shaped as in endpoint 1.

Validate: text fields not blank, `price` above 0, `deliveredDate` not before `purchaseDate` or in the future, window 0 to 365, months 0 to 120.

### 3. POST /api/purchases/{id}/return-request
No body. The user presses this when they start a return. Response 200: the updated Purchase with `returnStatus: "requested"`.
Allow it only when `returnStatus` is null and today is on or before `returnDeadline`. Otherwise respond 409.

### 3b. Automatic tracking (server side, no endpoint)
After the request, **the user never changes the status**. Your Spring Boot app does, and the React app notices by polling `GET /api/purchases` (every 15 seconds while a return is open, and not at all otherwise).

Status path: `requested → picked_up → received → refund_processing → refunded`. While `refund_processing`, set `refundNote` to `"approved"` or `"failed"` when known. Both are `null` otherwise.

Where updates come from:
1. **Webhooks:** the courier or retailer calls an endpoint of yours (for example `POST /api/webhooks/courier`) when the parcel moves. This is best, but needs their API and a shared secret you verify.
2. **Scheduled polling:** a `@Scheduled` job asks the courier's tracking API for each open return.
3. **Email parsing:** read shipping emails. This is fragile.

Each one needs a courier or retailer you have an agreement or API key with. ReturnWise has none yet, so for now the demo simulates it.

Suggested extras: a `ReturnEvent` table (purchaseId, status, occurredAt) so you can show a history. Add `returnUpdatedAt` and `events` to the Purchase JSON if you want the app to show them.

### 4. POST /api/purchases/{id}/invoice
`multipart/form-data` with parts `file` (PDF or image, up to 10 MB) and `number` (text).
Response 200: the updated Purchase, with `invoice.fileName`, `invoice.type` (MIME type) and `invoice.url` filled in. `url` is a path starting with `/api/`.

### 5. GET /api/purchases/{id}/invoice/file
Responds with the file bytes, its `Content-Type` and `Content-Disposition: inline`.
The app shows PDFs in a frame. Spring Security blocks framing by default, so allow same-origin frames (`frameOptions` → `sameOrigin`).

### 6. POST /api/purchases/{id}/eligibility
Request:

```json
{
  "issue": "Screen flickers",
  "started": "normal",
  "physical": "no",
  "water": "no",
  "repair": "none"
}
```

| Field | Values |
|---|---|
| started | normal, after_event, unsure |
| physical, water | no, yes, unsure |
| repair | none, authorised, unauthorised, unsure |

Response 200:

```json
{
  "verdict": "covered",
  "reasons": [
    { "ok": "yes", "text": "The warranty is in date until 13 Dec 2027." },
    { "ok": "yes", "text": "You reported no physical damage." }
  ],
  "policy": {
    "covers": ["Manufacturing defects in parts and workmanship"],
    "excludes": ["Water or liquid damage"]
  }
}
```

`verdict` is `covered`, `excluded` or `verify`. `ok` is `yes`, `no` or `unsure`.
Port the rules from `src/utils/eligibility.js` into a Java service. `excluded` wins over `verify`, which wins over `covered`.

### 7. GET /api/repairs
```json
[
  {
    "id": 1,
    "productId": 7,
    "date": "2026-08-18",
    "centre": "Hearth Care, Vijayawada",
    "issue": "Drum made a grinding noise",
    "cost": 0,
    "status": "Completed"
  }
]
```

### 8. POST /api/repairs
Request is the same object without `id`. `productId` arrives as a string such as `"7"`, which Jackson converts to `Long`. `status` is `"In progress"` or `"Completed"`.
Response 201: the saved Repair.

### 9 and 10. GET and PUT /api/preferences
The PUT request, and both responses, use:

```json
{ "name": "Asha", "email": "asha@example.com", "returns": true, "warranty": true }
```

`returns` and `warranty` turn the two reminder types on or off. Return empty strings and `true` for a new user.

## Java side

Suggested layers: `controller → service → repository → MySQL`, with DTO records for JSON and separate `@Entity` classes for tables.

| Entity | Fields | Relations |
|---|---|---|
| Purchase | the fields of endpoint 1, with invoice and policy split out | has many Repair, one Invoice |
| Invoice | number, fileName, type, storagePath | belongs to Purchase |
| Repair | date, centre, issue, cost, status | belongs to Purchase |
| Preferences | name, email, returns, warranty | one per user |

`policy` can be two `@ElementCollection` lists on Purchase. Store `returnStatus` as an enum with `@Enumerated(EnumType.STRING)`, and add `@JsonValue` so it serializes in lower case.

```java
public record PurchaseRequest(
    @NotBlank String name, @NotBlank String brand, @NotBlank String model,
    @NotBlank String category, @NotBlank String retailer,
    @NotNull @Positive BigDecimal price,
    @NotNull LocalDate purchaseDate, @NotNull @PastOrPresent LocalDate deliveredDate,
    @Min(0) @Max(365) int returnWindowDays,
    @Min(0) @Max(120) int warrantyMonths) {}
```

Dependencies: Spring Web, Spring Data JPA, Validation, MySQL Driver.

`application.properties` for local development:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/returnwise
spring.datasource.username=${DB_USER}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=11MB
```

Create the database first with `CREATE DATABASE returnwise;`.

## Suggested order
1. Purchase entity, repository, `GET` and `POST /api/purchases`. Test with Postman or curl.
2. `GET` and `POST /api/repairs`. Now set `VITE_USE_MOCK=false`.
3. Return status and its transition rules.
4. Invoice upload and download.
5. Eligibility service and preferences.
6. Spring Security. Filter every query by the signed-in user, and keep CSRF protection on using `CookieCsrfTokenRepository.withHttpOnlyFalse()`. The front end already sends the `X-XSRF-TOKEN` header. Then add the authentication endpoints above and set `VITE_USE_MOCK_AUTH=false`.

Steps 1 to 5 have no login, so run them only on your own computer.

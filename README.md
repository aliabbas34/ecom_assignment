# Coin Store

A small ecommerce web app. Customers browse products, fill a cart and pay with digital coins, the store's only currency. Every new customer starts with 1000 coins.

- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL with Prisma ORM 7

All commands below are for **PowerShell on Windows**.

## Prerequisites

| Tool | Version | Check it with |
| --- | --- | --- |
| Node.js | 22.13 or newer in the 22 series, or 24 and above | `node --version` |
| PostgreSQL | 16 or newer | `Get-Service postgresql*` should show `Running` |

You need the password you chose for the `postgres` user when you installed PostgreSQL.

## Setup

You need two terminals: one for the backend and one for the frontend. Open both in the project's main folder.

### 1. Backend (first terminal)

Install the packages and create your settings file:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Generate a random value for `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `server\.env` and change two values:

- In `DATABASE_URL`, replace `YOUR_PASSWORD` with your PostgreSQL password.
- In `JWT_SECRET`, paste the random value you just generated.

Create the database and its tables. You do not need to create the database yourself:

```powershell
npm run db:migrate
```

Generate the Prisma Client, which is the code the backend uses to talk to the database:

```powershell
npm run db:generate
```

Add the sample users and products:

```powershell
npm run db:seed
```

> **Warning:** seeding deletes all existing users, products and orders first.

Start the backend:

```powershell
npm run dev
```

You should see `Server running at http://localhost:5000`. Leave this terminal open.

### 2. Frontend (second terminal)

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

Open <http://localhost:5173> in your browser.

### Running it again later

You only need `npm run dev` in `server` and `npm run dev` in `client`. Both restart or refresh by themselves when you save a file.

## Test logins

| Role | Email | Password | Coins |
| --- | --- | --- | --- |
| Admin | `admin@example.com` | `admin1234` | 0 |
| Customer | `asha@example.com` | `customer1234` | 1000 |
| Customer | `ravi@example.com` | `customer1234` | 1000 |

These are for local development only. Admins can open `/admin` but cannot place orders.

## Environment variables

Real settings live in `.env` files, which Git ignores. Never commit them.

**`server\.env`**

| Name | Meaning |
| --- | --- |
| `DATABASE_URL` | Address of the PostgreSQL database, including the username and password |
| `JWT_SECRET` | Secret used to sign login tokens. Changing it logs everyone out |
| `PORT` | Port the backend runs on |
| `CLIENT_URL` | Address of the frontend, the only website allowed to call the backend from a browser |

**`client\.env`**

| Name | Meaning |
| --- | --- |
| `VITE_API_URL` | Address of the backend API. Everyone can see this value in the browser |

Restart the backend or frontend after changing its `.env` file.

## Changing the database

1. Edit `server\prisma\schema.prisma`.
2. In the `server` folder, create a migration with a name that describes your change:

   ```powershell
   npx prisma migrate dev --name describe_your_change
   ```

3. Update the Prisma Client:

   ```powershell
   npm run db:generate
   ```

4. Restart the backend, and commit the new folder in `prisma\migrations` with your code.

To look at the data in your browser, run `npx prisma studio` in the `server` folder.

## Folder structure

```text
client/
  public/images/      Product images
  src/
    api.js            The only file that sends requests to the backend
    App.jsx           The list of pages and their addresses
    components/       Small pieces of UI used by the pages
    context/          Data shared by the whole app: logged-in user and cart
    hooks/            Reusable React logic
    pages/            One file per page
server/
  prisma/
    schema.prisma     Database models
    migrations/       History of database changes
    seed.js           Creates the sample data
  src/
    index.js          Starts the server and connects the routes
    routes/           Which address runs which controller
    controllers/      What each request does, including its validation
    middleware/       Login checks, role checks and error handling
    AppError.js       Error with a status code and a message for the user
    cleanText.js      Tidies text received from a request
    parseId.js        Checks IDs received in an address
    prismaClient.js   The shared database connection
```

## API endpoints

All addresses start with `http://localhost:5000/api`. Where a login is needed, send this header:

```text
Authorization: Bearer YOUR_TOKEN
```

| Method | Address | Who can use it | What it does |
| --- | --- | --- | --- |
| POST | `/auth/register` | Everyone | Creates a customer. Send `name`, `email`, `password` |
| POST | `/auth/login` | Everyone | Logs in. Send `email`, `password` |
| GET | `/auth/me` | Logged in | Returns the current user and coin balance |
| GET | `/products` | Everyone | Returns all products |
| GET | `/products/:id` | Everyone | Returns one product |
| POST | `/orders` | Customers | Places an order |
| GET | `/orders/:id` | The customer who placed it | Returns one order |
| GET | `/admin` | Admins | Returns a welcome message |
| POST | `/dev/coins` | Customers | Adds 100 coins, see below |

Register and login return a `token` and the `user`. There is no logout endpoint: the frontend logs out by deleting its token. Tokens stop working after 7 days.

To place an order, send the products and the address. The backend reads the prices from the database:

```json
{
  "items": [{ "productId": 1, "quantity": 2 }],
  "shippingAddress": {
    "fullName": "Asha Customer",
    "phone": "9876543210",
    "addressLine": "12 Lake Road",
    "city": "Pune",
    "state": "Maharashtra",
    "pinCode": "411001"
  }
}
```

### Error responses

Every error has the same shape. `fieldErrors` is empty unless a form field needs correcting:

```json
{
  "message": "Please correct the highlighted fields.",
  "fieldErrors": { "email": "Enter a valid email address." }
}
```

| Status | Meaning |
| --- | --- |
| 400 | The request is missing something or has an invalid value |
| 401 | Not logged in, or the login has expired |
| 403 | Logged in, but with the wrong role |
| 404 | Not found. Another customer's order also gives this answer |
| 409 | The request conflicts with current data, such as low stock, too few coins or a used email |
| 500 | Unexpected problem. The details are in the backend terminal |

### Developer endpoint: add 100 coins

`POST /api/dev/coins` adds 100 coins to the customer who sends the request. The backend finds the customer from the token and ignores the request body. It is only for testing, so the frontend does not use it.

Log in and save the token:

```powershell
$body = @{ email = "asha@example.com"; password = "customer1234" } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/login" -ContentType "application/json" -Body $body
```

Add the coins:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/dev/coins" -Headers @{ Authorization = "Bearer $($login.token)" }
```

PowerShell shows the new `coinBalance`, for example `1100`. Refresh the browser to see it in the header.

> This endpoint is always switched on. Remove it before putting the app on the internet, because any customer could give themselves coins.

## Common errors

**`npm.ps1 cannot be loaded because running scripts is disabled on this system`**
Windows is blocking PowerShell scripts. Type `npm.cmd` instead of `npm`, and `npx.cmd` instead of `npx`.

**`P1000: Authentication failed`**
The password in `DATABASE_URL` is wrong. If your password contains symbols such as `@`, `#`, `/` or `:`, they must be written as codes. This prints the version to use:

```powershell
node -e "console.log(encodeURIComponent('YOUR_PASSWORD'))"
```

**`P1001: Can't reach database server`**
PostgreSQL is not running, or the port in `DATABASE_URL` is wrong. Open the Windows Services app and start the `postgresql` service.

**`DATABASE_URL and JWT_SECRET are required`**
`server\.env` is missing or incomplete. Repeat the `.env` step in Setup.

**`Named export 'PrismaClient' not found`**
Run `npm run db:generate` in the `server` folder.

**`The table ... does not exist`**
Run `npm run db:migrate` in the `server` folder.

**`EADDRINUSE` or `Port 5173 is already in use`**
The app is probably already running in another terminal. Stop it there with `Ctrl + C`.

**The page says "Could not reach the server"**
Check that the backend is running, that `client\.env` exists, and that `CLIENT_URL` in `server\.env` is exactly `http://localhost:5173`.

**You are logged out, or cart items are "no longer available", after seeding**
Seeding creates new users and products with new IDs. Log in again and remove the old items from the cart.

**Prisma shows an "Update available 7.10.1 -> 8.0.1" box**
Ignore it. This project uses Prisma 7 on purpose, and Prisma 8 works differently.

**`npm install` in `server` reports 4 high severity vulnerabilities**
They are in packages used by the Prisma command-line tool, not by the running backend. Do not run `npm audit fix --force`, because it installs Prisma 8, which works differently.

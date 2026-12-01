# Bus Ticket Booking System (BusGo)

A full-stack MERN mini project for **MCA Semester 1: Full Stack Web Development Lab (Practicals 6 to 14)**.
Passengers search buses, pick seats on a live seat map, and get a printable ticket. Admins manage buses and bookings from a protected dashboard.

> **Payments are a demo.** No real payment gateway is connected and no money or card details are collected.

## Features

**Passengers (no account needed)**
- Search buses by source, destination and date (data comes from MongoDB)
- Filters: bus type (AC / Non-AC / Sleeper / Seater), maximum price, departure time
- Interactive seat map: green = available, blue = selected, red = booked; up to 6 seats per booking
- Passenger form with frontend and backend validation
- Unique booking ID, printable ticket, booking confirmation page
- My Bookings: view ticket, cancel booking (seats are released), search booking by ID
- About, Contact (saved to MongoDB) and 404 pages, toast notifications, loading and error states

**Admin**
- Login with bcrypt-hashed password and JWT; protected routes
- Dashboard: total buses, bookings, passengers, revenue, revenue by route
- Add / edit / delete buses
- View and search bookings, update booking status

## Technology stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router DOM, Axios, HTML5, CSS3, JavaScript, React Hooks |
| Backend | Node.js, Express.js, REST API, CORS, dotenv, bcrypt, jsonwebtoken |
| Database | MongoDB, Mongoose |
| Testing / VCS | Postman, Git, GitHub |

## Folder structure

```
bus-ticket-booking-system/
  frontend/
    public/
    src/
      components/   Navbar, Footer, BusCard, SeatLayout, SearchForm, BusForm, Loader, ...
      pages/        Home, SearchBuses, SeatSelection, PassengerDetails, BookingConfirmation,
                    MyBookings, About, Contact, NotFound, admin/
      layouts/      MainLayout, AdminLayout
      services/     api.js (Axios), busService, bookingService, authService, contactService
      context/      AuthContext, ToastContext
      styles/       index.css
      utils/        helpers.js
      App.jsx  main.jsx
    package.json  .env.example
  backend/
    config/  controllers/  models/  routes/  middleware/  utils/ (incl. seed.js)
    server.js  package.json  .env.example
  postman/Bus_Ticket_Booking_API.postman_collection.json
  README.md  .gitignore
```

## Installation

### Prerequisites
- Node.js 18 or newer and npm
- MongoDB Community Server running locally (or a free MongoDB Atlas cluster)
- MongoDB Compass (optional, to view data), Postman, Git

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```
Open `backend/.env` and set `JWT_SECRET` to your own long random string. For Atlas, replace `MONGO_URI` with your connection string.

Add sample data and the development admin account:
```bash
npm run seed
```
This **deletes all buses and bookings**, then inserts 14 buses x 7 days (98 scheduled trips, starting today) and creates the admin from `.env` (default `admin@busbooking.com` / `Admin@12345`). Run it again whenever the sample dates run out.

Start the API:
```bash
npm run dev       # auto-restarts with nodemon  (or: npm start)
```
Expected: `Server running on http://localhost:5000` and `MongoDB connected: ...`

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open **http://localhost:5173**. Admin login: **http://localhost:5173/admin/login**.

## Sample data
Routes include Ahmedabad to Mumbai, Surat, Vadodara, Udaipur and Jaipur; Surat to Pune; Rajkot to Ahmedabad; Jaipur to Delhi; Mumbai to Pune; Pune and Udaipur to Ahmedabad. Bus types, prices, timings and booked seats vary so you can test the filters and the seat map.

## How booking works (double-booking protection)
1. The server validates the passenger data and seat numbers.
2. It reserves seats with **one atomic MongoDB update**: `findOneAndUpdate({ _id, bookedSeats: { $nin: seats }, availableSeats: { $gte: n } }, { $push, $inc })`. The check and the update happen together, so two people cannot take the same seat.
3. If another user got there first, the API returns **409** and nothing changes.
4. The booking is saved with a unique booking ID. If saving fails, the seats are released again.
5. **Cancelling** first flips the booking from Confirmed to Cancelled (only if it is still Confirmed), and only then returns the seats to the bus. A booking can never release seats twice.
6. The total amount is calculated on the server (`price x seats`), never trusted from the browser.

## API documentation

Base URL: `http://localhost:5000/api`. All responses are JSON: `{ success, message?, data }`.
Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description | Success |
|---|---|---|---|---|
| POST | /auth/login | Public | Admin login, returns JWT | 200 |
| GET | /auth/me | Admin | Verify token / profile | 200 |
| GET | /buses | Public | List buses. Query: `source`, `destination`, `date` (YYYY-MM-DD), `busType`, `minPrice`, `maxPrice`, `limit` | 200 |
| GET | /buses/:id | Public | One bus with seat data | 200 |
| POST | /buses | Admin | Add a bus | 201 |
| PUT | /buses/:id | Admin | Update a bus | 200 |
| DELETE | /buses/:id | Admin | Delete a bus (blocked if it has confirmed bookings) | 200 |
| POST | /bookings | Public | Create booking and reserve seats | 201 |
| GET | /bookings?ids=A,B | Public | Bookings for the given booking IDs (My Bookings) | 200 |
| GET | /bookings | Admin | All bookings | 200 |
| GET | /bookings/:id | Public | One booking by `_id` or booking ID | 200 |
| PUT | /bookings/:id | Admin | Change status: Confirmed, Completed, Cancelled | 200 |
| DELETE | /bookings/:id | Public | Cancel booking and release seats (record is kept as Cancelled) | 200 |
| POST | /contact | Public | Save a contact message | 201 |

Error codes used: **400** validation / bad input, **401** missing or invalid token, **403** not an admin, **404** not found, **409** seat already booked, **500** server error.

Example: create a booking
```json
POST /api/bookings
{
  "busId": "<bus _id>",
  "selectedSeats": [5, 6],
  "passengerName": "Riya Shah", "age": 24, "gender": "Female",
  "email": "riya@example.com", "mobile": "9876543210"
}
```

> Design note: passengers do not log in, so booking lookup is by booking ID (like many real ticket sites). The browser remembers the IDs it created in `localStorage` for the My Bookings page. The assignment only asks for admin authentication.

## Postman testing (Practical 11)
1. Start the backend and run `npm run seed`.
2. Postman: **Import** `postman/Bus_Ticket_Booking_API.postman_collection.json`.
3. Collection variables are pre-filled (`baseUrl`, `adminEmail`, `adminPassword`). Check them if you changed `.env`.
4. Run **1. Auth, then 2. Buses, then 3. Bookings, then 4. Contact** (right-click the collection, **Run collection**). Order matters because early requests save `token`, `busId`, `freeSeat` and `bookingId` for later ones.
5. Every request has tests that check the status code in its name, for example `[201]`.

Successful requests: login 200, get all / one bus 200, add bus 201, update bus 200, delete bus 200, create booking 201, get bookings 200, cancel booking 200.

Error cases already included: wrong password 401, empty login 400, no token 401, invalid ID format 400, valid but unknown ID 404, empty / invalid fields 400, same source and destination 400, invalid time 400, seat out of range 400, **double booking the same seat 409**, cancelling twice 400.

Tip: after "Cancel booking", open the bus in MongoDB Compass. The seat is gone from `bookedSeats` and `availableSeats` went up by one.

## Manual test checklist
1. Home: pick Ahmedabad to Mumbai and today's date, then Search buses.
2. Use the filters (type, price slider, departure time).
3. Open View seats, select 2 seats (they turn blue). Red seats cannot be clicked. Check the total.
4. Continue, submit the empty form (errors appear), then fill it in and confirm.
5. Ticket page shows the booking ID. Click Print ticket.
6. Refresh the page: the ticket is still there (data is in MongoDB). Open the same bus again: the seats are red.
7. My Bookings: Cancel booking, then check the bus again: the seats are green.
8. Admin login, add a bus, edit it, delete it, change a booking status.

## Git and GitHub (Practical 13)
```bash
git init
git add .
git status                               # confirm .env and node_modules are NOT listed
git commit -m "chore: initial project structure and .gitignore"

git branch -M main
git checkout -b feature/backend-api      # create and switch to a branch
# ...work, then:
git add backend
git commit -m "feat(backend): add models, controllers and routes"
git checkout main
git merge feature/backend-api            # merge the feature into main

git remote add origin https://github.com/<your-username>/bus-ticket-booking-system.git
git push -u origin main
git push origin feature/backend-api      # push other branches the same way
```

Suggested commit history:
1. `chore: initial project structure and .gitignore`
2. `feat(backend): express server and MongoDB connection`
3. `feat(backend): bus, booking and contact models`
4. `feat(backend): admin login with bcrypt and JWT`
5. `feat(backend): bus CRUD API and seed script`
6. `feat(backend): booking API with atomic seat reservation and cancellation`
7. `test: add Postman collection`
8. `feat(frontend): vite setup, layouts, routing and services`
9. `feat(frontend): search, seat selection, passenger details and ticket pages`
10. `feat(frontend): my bookings, about and contact pages`
11. `feat(frontend): admin login and dashboard`
12. `docs: add README`

**Never commit** `node_modules`, `.env`, passwords or the JWT secret. If you committed `.env` by mistake: `git rm --cached backend/.env`, commit, and **change your secrets**.

## Screenshots
Add your screenshots to a `screenshots/` folder and link them here.

| Page | Screenshot |
|---|---|
| Home | `screenshots/home.png` |
| Search results | `screenshots/search.png` |
| Seat selection | `screenshots/seats.png` |
| Ticket | `screenshots/ticket.png` |
| Admin dashboard | `screenshots/admin.png` |

## Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed: ECONNREFUSED` | Start the MongoDB service, or use an Atlas URI in `MONGO_URI` |
| `Missing MONGO_URI or JWT_SECRET` | You have not created `backend/.env` (copy `.env.example`) |
| `EADDRINUSE: port 5000` | Change `PORT` in `backend/.env` and `VITE_API_URL` in `frontend/.env` |
| Browser shows "Cannot reach the server" | Backend not running, or wrong `VITE_API_URL`. Restart `npm run dev` in the frontend after editing `.env` |
| CORS error in the console | Open the site at exactly `http://localhost:5173` (matches `CLIENT_URL`) |
| No buses on the home page | Run `npm run seed` in `backend` (sample buses cover 7 days from the day you seed) |
| Admin login says invalid email or password | Run `npm run seed` (creates the admin) and use the values from `backend/.env` |
| `bcrypt` fails to install on Windows | Install Node LTS and re-run `npm install`; as a last resort use `bcryptjs` (same API: change the `require` in `models/Admin.js`) |
| Add bus returns 400 "Duplicate value" | The same bus number already runs on that date |

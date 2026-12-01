import { BRAND } from "../utils/helpers";

export default function About() {
  return (
    <div className="container page prose">
      <h1>About {BRAND}</h1>
      <p>{BRAND} is a bus ticket booking system built as an MCA Semester 1 Full Stack Web Development mini project. It shows how a real booking flow works from the browser to the database.</p>

      <h2>What it does</h2>
      <p>Passengers search buses by route and date, pick seats on a live seat map, enter their details and receive a printable ticket with a unique booking ID. Cancelling a booking puts its seats back on sale. Administrators manage buses and bookings from a protected dashboard.</p>

      <h2>How it is built</h2>
      <p>The website is a React app created with Vite. It talks to an Express REST API using Axios, and the API stores everything in MongoDB through Mongoose. Admin passwords are hashed with bcrypt and sessions use JSON Web Tokens.</p>

      <h2>A note on payments</h2>
      <p>Payments are a demo. No real payment gateway is connected, and no money or card details are collected.</p>
    </div>
  );
}

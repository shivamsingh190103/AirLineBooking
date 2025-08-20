## SkyBook Frontend

- Dev server: `npm run dev` → `http://localhost:5173`
- Proxies API to the gateway at `http://localhost:3004` for `/auth`, `/bookingservice`, `/flightservice` (see `vite.config.js`).

Pages
- Auth: `/signin`, `/signup`
- Flights search: `/flights` (query by `departureAirportId`, `arrivalAirportId`, `minPrice`, `maxPrice`)
- Book: `/book?flightId=ID`

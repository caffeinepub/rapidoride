# RapidoRide

## Current State
New project. No existing backend or frontend.

## Requested Changes (Diff)

### Add
- Ride booking app inspired by Rapido (bike taxi / auto / cab booking platform)
- Landing/home page with hero section, ride categories (Bike, Auto, Cab), and how-it-works section
- Ride booking flow: enter pickup and drop location, select ride type, see fare estimate, confirm booking
- Ride tracking page: shows booking status (Searching → Driver Assigned → On the way → Arrived → Completed)
- Ride history list per user
- Driver profiles (name, rating, vehicle info)
- User profile page (name, ride count, wallet balance)
- Authentication via Internet Identity

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend (Motoko):
   - User profile management (create, get, update)
   - Ride booking: createBooking(pickup, drop, rideType) → BookingId
   - Ride status management: getBooking, updateStatus
   - Ride history: getUserRides
   - Mock driver assignment with static driver profiles
   - Fare estimation: estimateFare(pickup, drop, rideType) → Nat

2. Frontend (React + Tailwind):
   - Landing page with hero, ride type selector, CTA
   - Booking form: pickup/drop inputs, ride type cards (Bike, Auto, Cab), fare estimate
   - Booking confirmation and status tracking page with step progress indicator
   - Ride history page
   - User profile/dashboard page
   - Bottom navigation bar (Home, My Rides, Profile)
   - Responsive mobile-first layout

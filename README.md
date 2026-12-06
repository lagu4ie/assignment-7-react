# EventFinder

EventFinder is a full-stack web application that allows users to discover upcoming events, view event details, create personal accounts, and save their favorite events.

Developed by Egor Androsov as a Computer Science final project at Belmont Abbey College.

## Features

- Browse upcoming events using the Ticketmaster Discovery API.
- Search for events by city.
- View detailed event information.
- Create a personal account.
- Securely log in and log out.
- Save and remove favorite events.
- Access saved events across browser sessions.
- Store favorites separately for each user.
- Protect authenticated pages from unauthorized access.
- Display loading states and error messages.
- Support responsive layouts.

## Technology Stack

### Frontend

- React 19
- Vite
- React Router
- JavaScript
- HTML and CSS
- React Context API

### Backend

- Node.js
- Vercel Serverless Functions
- PostgreSQL
- Neon Database
- bcryptjs
- jose (JWT authentication)

### Testing and Development

- Vitest
- React Testing Library
- ESLint
- Git and GitHub

## Application Architecture

The React frontend communicates with the Ticketmaster Discovery API to retrieve event information and with serverless backend endpoints to manage authentication and favorites.

The backend communicates with a Neon PostgreSQL database to store user accounts, hashed passwords, and saved events.

Authentication is managed through signed JSON Web Tokens stored in HttpOnly cookies.

## Getting Started

### Prerequisites

- Node.js compatible with the project's dependencies
- npm
- Git
- Vercel CLI
- Ticketmaster API key
- Neon PostgreSQL database

### Installation

Clone the repository:

```bash
git clone https://github.com/lagu4ie/assignment-7-react.git
cd assignment-7-react
git checkout final-project
npm install
```

Install Vercel CLI if necessary:

```bash
npm install -g vercel
```

### Environment Variables

Create a `.env` file in the project root with the following variables:

```env
VITE_TICKETMASTER_API_KEY=your_ticketmaster_api_key
DATABASE_URL=your_neon_database_connection_string
JWT_SECRET=your_random_jwt_secret
APP_ORIGIN=http://localhost:3000
```

Use a securely generated JWT secret of at least 32 characters.

Never commit actual environment variables or database credentials to GitHub. The Ticketmaster key is used by the frontend and is therefore visible to browser users.

### Database Setup

Create a PostgreSQL database using Neon.

The application requires two tables:

- `users`: stores account information and hashed passwords.
- `favorites`: stores saved event information associated with individual users.

User emails must be unique. The favorites table must also prevent duplicate event IDs for the same user.

### Run Locally

Start the application and its backend functions:

```bash
vercel dev --listen 3000
```

Open http://localhost:3000 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create a user account |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | Clear the authentication cookie |
| GET | /api/auth/me | Retrieve the current authenticated user |
| GET | /api/favorites | Retrieve the user's saved events |
| POST | /api/favorites/add | Save an event |
| POST | /api/favorites/remove | Remove a saved event |

## Security

The application implements several security measures:

- Password hashing using bcrypt with 12 salt rounds.
- Signed JWT authentication with a 24-hour expiration.
- HttpOnly authentication cookies.
- Secure cookies in production.
- SameSite Strict cookie protection.
- Request origin validation.
- Server-side input validation.
- Parameterized PostgreSQL queries.
- User-specific database queries.
- Environment variable protection through `.gitignore`.
- Generic server error responses.

The favorites endpoints require authentication and use the authenticated user's ID to determine which database records can be accessed or modified.

## Automated Testing

Run all automated tests:

```bash
npm run test -- --run
```

The project contains 16 automated frontend tests across five test files.

| Test File | Number of Tests |
|---|---:|
| Auth.test.jsx | 7 |
| ProtectedRoute.test.jsx | 2 |
| Favorites.test.jsx | 4 |
| FavoritesContext.test.jsx | 2 |
| EventCard.test.jsx | 1 |
| Total | 16 |

The tests cover authentication flows, registration validation, session restoration, logout, protected routes, event rendering, saving and removing favorites, loading states, and API error handling.

API responses are mocked during automated frontend testing to avoid modifying the live database.

Manual testing was also performed to verify database persistence and account isolation.

## Code Quality

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Latest verification results:

- Automated tests: 16 out of 16 passed.
- ESLint: zero errors and zero warnings.
- Production build: successful.

## Deployment

The application is designed to be deployed using Vercel, with Neon providing the PostgreSQL database.

Production environment variables must be configured in the Vercel project settings.

## Future Improvements

- Login and registration rate limiting.
- Password reset functionality.
- Email verification.
- Server-side session revocation.
- Additional backend integration tests.
- More advanced event filtering and recommendations.

## Author

Egor Androsov

Computer Science — Belmont Abbey College

GitHub: https://github.com/lagu4ie
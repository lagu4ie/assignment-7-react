# EventFinder

EventFinder is a full-stack web application that helps users discover upcoming events, search by city, view event details, and save their favorite events. The application integrates the Ticketmaster Discovery API with secure user authentication and persistent PostgreSQL storage.

Developed by **Egor Androsov** as a final project for CS381 — Application Development II: Frontend at Belmont Abbey College.

## Live Application

- [Live Website](https://assignment-7-react-tau.vercel.app)
- [GitHub Repository](https://github.com/lagu4ie/assignment-7-react)
- [Final Project Branch](https://github.com/lagu4ie/assignment-7-react/tree/final-project)

## Features

- Browse upcoming events using the Ticketmaster Discovery API.
- Search for events by city.
- View detailed event information.
- Register, log in, and log out.
- Save and remove favorite events.
- Access persistent, account-specific favorites across sessions.
- Protected routes and backend endpoints.
- Responsive design for desktop and mobile devices.
- Loading states, form validation, and error handling.

## Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, JavaScript, HTML, CSS, Vite |
| Routing | React Router |
| State Management | React Context API |
| Backend | Node.js, Vercel Functions |
| Database | Neon PostgreSQL, Postgres.js |
| Authentication | JWT, jose, bcryptjs, HTTP Cookies |
| External API | Ticketmaster Discovery API |
| Testing | Vitest, React Testing Library |
| Code Quality | ESLint |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Project Architecture

```text
src/
  components/       Reusable UI components
  context/          Authentication and favorites state
  pages/            Application pages
  services/         Ticketmaster API integration
  tests/            Automated tests
  App.jsx           Application routing and providers

api/
  auth/             Registration, login, logout, and session endpoints
  favorites/        List, add, and remove favorites

server/
  db.js             PostgreSQL database connection
  auth.js           JWT and session utilities
  security.js       Request validation and security utilities

vercel.json         Deployment and routing configuration
```

The React frontend retrieves event information from the Ticketmaster Discovery API and communicates with the Vercel backend for authentication and favorites.

The backend validates requests and uses PostgreSQL to store user accounts and saved events. React Context provides shared authentication and favorites state throughout the application.

## Application Routes

| Route | Description | Access |
| --- | --- | --- |
| `/` | Home page | Public |
| `/events` | Browse and search events | Public |
| `/events/:id` | Event details | Public |
| `/login` | User login | Public |
| `/register` | User registration | Public |
| `/favorites` | Saved favorite events | Authenticated |
| `*` | Not found page | Public |

## Getting Started

### Prerequisites

Before running the application locally, make sure you have:

- Node.js and npm
- Git
- Vercel CLI
- Neon PostgreSQL database
- Ticketmaster Discovery API key

### Installation

Clone the repository and switch to the final project branch:

```bash
git clone -b final-project https://github.com/lagu4ie/assignment-7-react.git
cd assignment-7-react
```

Install the required dependencies:

```bash
npm install
```

Install Vercel CLI:

```bash
npm install -g vercel
```

### Environment Variables

Create a `.env` file in the root directory of the project.

Add the following environment variables:

```env
VITE_TICKETMASTER_API_KEY=your_ticketmaster_api_key
DATABASE_URL=your_neon_postgresql_connection_string
JWT_SECRET=your_secure_random_secret
APP_ORIGIN=http://localhost:3000
```

Generate a secure JWT secret using the following command:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Replace the placeholder values with your own credentials.

Never commit actual credentials or environment files to GitHub. Database credentials and JWT secrets must remain server-side.

The Ticketmaster API key is used by the frontend and is therefore visible in the client bundle.

### Database Setup

Create a PostgreSQL database using Neon.

The following compatible database schema can be used for a new installation.

```sql
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id TEXT NOT NULL,
    event_data JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, event_id)
);
```

#### Users Table

The users table stores registered user accounts, including:

- Unique user ID
- Full name
- Email address
- Hashed password
- Account creation date

Passwords are never stored as plain text.

#### Favorites Table

The favorites table stores saved Ticketmaster events associated with individual user accounts.

The foreign key constraint maintains database integrity, while the unique constraint prevents users from saving the same event multiple times.

### Run Locally

Start the local development server:

```bash
vercel dev --listen 3000
```

Open the application in your browser:

http://localhost:3000

Vercel CLI may prompt you to sign in and configure or link a project.

Vercel Dev runs both the React frontend and backend API endpoints locally. A separate development database is recommended when testing changes independently of production.

## Backend API

### Authentication Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/auth/me` | Retrieve the authenticated user |

### Favorites Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/favorites` | Retrieve saved events |
| POST | `/api/favorites/add` | Save an event |
| POST | `/api/favorites/remove` | Remove a saved event |

All favorites endpoints require authentication.

Registration accepts a name, email address, and password. Login accepts an email address and password.

Adding a favorite accepts an event object, while removing a favorite accepts an event ID.

POST requests use JSON and are subject to request origin and content-type validation.

## Authentication

EventFinder uses JSON Web Tokens (JWT) to manage authenticated user sessions.

The authentication process works as follows:

1. A user creates an account using the registration page.
2. The backend validates the submitted information.
3. The password is hashed using bcrypt before being stored in PostgreSQL.
4. A signed JWT is generated after successful authentication.
5. The JWT is stored in an HttpOnly session cookie.
6. Protected backend endpoints validate the session before processing requests.
7. Logging out clears the authentication cookie.

The application restores the user's session when the page is refreshed.

Unauthenticated users attempting to access the Favorites page are redirected to the login page.

## State Management

The application uses the React Context API to manage shared state.

### AuthContext

AuthContext manages:

- Current authenticated user
- Authentication status
- Registration
- Login
- Logout
- Session restoration
- Authentication errors
- Loading states

### FavoritesContext

FavoritesContext manages:

- Retrieving saved events
- Adding favorite events
- Removing favorite events
- Checking whether an event is saved
- Loading states
- Error handling

Unlike the original version of the application, favorites are stored in PostgreSQL instead of browser localStorage.

This allows users to access their saved events across browser sessions and devices.

## Security

Several security measures are implemented to protect user accounts and application data.

### Password Security

- Passwords are hashed using bcrypt.
- A bcrypt cost factor of 12 is used.
- Plain-text passwords are not stored in the database.
- Password length is validated before registration.

### JWT Security

- JWTs are signed on the server.
- Authentication tokens expire after 24 hours.
- The JWT signing secret is stored in an environment variable.
- Protected endpoints validate authentication tokens.

### Cookie Security

Session cookies use the following security attributes:

- HttpOnly
- Secure in production
- SameSite=Strict
- Path=/

HttpOnly helps prevent JavaScript from accessing authentication cookies.

Secure ensures that cookies are transmitted over HTTPS in production.

SameSite=Strict helps protect against cross-site request forgery.

### SQL Injection Protection

Database queries use parameterized SQL through Postgres.js.

User input is not directly concatenated into SQL queries.

### Cross-Site Scripting Protection

React's default output escaping helps reduce the risk of cross-site scripting.

User-provided information is also validated before being processed by the backend.

### Cross-Site Request Forgery Protection

The application validates request origins and content types for POST requests.

SameSite cookies provide an additional layer of CSRF protection.

### Access Control

Protected backend endpoints require a valid authenticated session.

Favorites queries are scoped to the authenticated user's ID.

Users cannot retrieve or modify another user's saved events through the implemented favorites endpoints.

### Additional Security Measures

- Input validation
- Email validation
- Duplicate account prevention
- Generic server error responses
- No-store API caching
- X-Content-Type-Options: nosniff
- HTTPS in production
- Sensitive credentials excluded from version control

## Testing

The application uses Vitest and React Testing Library for automated testing.

Run all automated tests:

```bash
npx vitest run
```

### Automated Test Coverage

| Test File | Tests |
| --- | --- |
| Auth.test.jsx | 7 |
| ProtectedRoute.test.jsx | 2 |
| FavoritesContext.test.jsx | 2 |
| Favorites.test.jsx | 4 |
| EventCard.test.jsx | 1 |
| Total | 16 |

The automated tests cover:

- Successful login
- Failed login
- User registration
- Password confirmation validation
- Session restoration
- Logout
- Protected route behavior
- Favorites state management
- Adding and removing favorites
- Favorites page rendering
- Loading states
- Error handling
- Event card rendering

Backend API requests are mocked in the frontend automated tests. Actual database and backend behavior were additionally verified through manual production testing.

## Production Testing

The deployed application was manually tested to verify its functionality.

| Test | Result |
| --- | --- |
| Homepage loads correctly | Passed |
| Browse events | Passed |
| Search events by city | Passed |
| View event details | Passed |
| Register a new account | Passed |
| Log out | Passed |
| Log in | Passed |
| Reject incorrect passwords | Passed |
| Save favorite events | Passed |
| Favorites persist after refreshing | Passed |
| Favorites persist after logging out and back in | Passed |
| Remove favorite events | Passed |
| Separate favorites for different accounts | Passed |
| Protected Favorites page | Passed |
| Responsive mobile layout | Passed |
| Direct page refreshes | Passed |

All 16 manual production tests passed.

### Production API Verification

Unauthenticated requests to protected API endpoints were tested using curl.

```bash
curl -i https://assignment-7-react-tau.vercel.app/api/auth/me
```

```bash
curl -i https://assignment-7-react-tau.vercel.app/api/favorites
```

Both endpoints returned:

```text
HTTP 401 Unauthorized
```

Response:

```json
{
  "error": "Authentication required."
}
```

These results confirm that the tested protected backend endpoints reject unauthenticated requests in production.

## Code Quality

ESLint is used to maintain consistent code quality and identify potential issues.

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Check dependencies for known security vulnerabilities:

```bash
npm audit
```

Check production dependencies:

```bash
npm audit --omit=dev
```

### Final Verification Results

| Check | Result |
| --- | --- |
| Automated Tests | 16/16 Passed |
| Manual Production Tests | 16/16 Passed |
| ESLint Errors | 0 |
| ESLint Warnings | 0 |
| Reported Dependency Vulnerabilities | 0 at verification |
| Production Build | Successful |
| Production Deployment | Successful |
| Protected API Verification | Passed |

## Deployment

EventFinder is deployed using Vercel, with Neon PostgreSQL providing persistent database storage.

The production deployment uses the `final-project` GitHub branch.

### Production Environment Variables

The following environment variables must be configured in the Vercel project settings:

- `DATABASE_URL`
- `JWT_SECRET`
- `VITE_TICKETMASTER_API_KEY`
- `APP_ORIGIN`

The production application origin is:

```env
APP_ORIGIN=https://assignment-7-react-tau.vercel.app
```

Sensitive credentials are stored in Vercel environment variables and are not included in the GitHub repository.

When configuring environment variables directly in Vercel, enter the values without surrounding quotation marks.

### Deploy to Production

```bash
vercel --prod
```

### Live Website

https://assignment-7-react-tau.vercel.app

## Project Development

EventFinder was originally developed as a React single-page application that allowed users to browse events through the Ticketmaster Discovery API.

The final project expanded the original application by introducing:

- Backend API development
- PostgreSQL database integration
- User registration and authentication
- Secure password storage
- JWT-based sessions
- Protected routes
- Persistent user-specific favorites
- Backend access control
- Additional automated tests
- Production deployment and verification

The project demonstrates how a frontend React application can be expanded into a full-stack web application with authentication, persistent data storage, and security controls.

## Challenges and Solutions

### Authentication and Session Management

One challenge was maintaining authentication state across page refreshes.

This was addressed by implementing an authentication context and a backend session endpoint that restores the authenticated user's information when the application loads.

### Persistent Favorites

The original application stored favorites in localStorage, which limited favorites to a specific browser.

This was improved by moving favorites into PostgreSQL and associating each saved event with an authenticated user account.

### Production Environment Configuration

During production deployment, an incorrectly formatted database connection string caused backend functions to return server errors.

The issue was resolved by correcting the environment variable formatting in Vercel and redeploying the application.

After the correction, the protected API endpoints returned the expected HTTP 401 responses, and all manual production tests passed.

### Testing Authentication and Favorites

Existing frontend tests needed to be updated after introducing asynchronous API requests and authentication.

Mocked API responses were implemented to test authentication, favorites management, loading states, and error handling.

## Future Improvements

Potential improvements include:

- Password reset functionality
- Email verification
- Rate limiting for authentication endpoints
- Server-side session revocation
- Advanced event filtering
- Event sorting by date and location
- User profile management
- Additional backend integration tests
- End-to-end automated testing
- Improved accessibility
- Additional performance optimizations

## Author

**Egor Androsov**

Computer Science Student

Belmont Abbey College

CS381 — Application Development II: Frontend

GitHub: https://github.com/lagu4ie

## Acknowledgments

Event information is provided by the Ticketmaster Discovery API.

The application was developed using React, Vite, Node.js, Neon PostgreSQL, Vercel, and other open-source development tools.

This project was completed as part of the Computer Science program at Belmont Abbey College.
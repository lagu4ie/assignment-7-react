# EventFinder - React Event Discovery Application

## Project Overview

EventFinder is a React Single Page Application (SPA) that allows users to discover upcoming concerts, sporting events, and entertainment activities using the Ticketmaster Discovery API.

This project was developed as part of the Final Project MVP assignment for CS381: Application Development II at Belmont Abbey College.

The goal of this project is to demonstrate React component architecture, client-side routing, state management, API integration, responsive design, and unit testing.

## Live Application

Website:
https://assignment-7-react-tau.vercel.app/

GitHub Repository:
https://github.com/lagu4ie/assignment-7-react

## Features

### Event Discovery
- Browse upcoming events in New York.
- View event names, dates, venues, and images.
- Retrieve real event information from Ticketmaster.
- Open individual event details.

### Favorites System
- Save events to a personal Favorites list.
- Remove previously saved events.
- View all saved events on a dedicated page.
- Keep favorites after refreshing the browser using localStorage.
- Share favorites state between components using React Context.

### Navigation
- Home page
- Events listing page
- Event details page
- Favorites page
- 404 Not Found page

### Responsive Design
- Mobile-first CSS styling.
- Responsive navigation.
- Flexible event cards.
- Layouts for mobile, tablet, and desktop devices.

## Technologies Used

- React 19
- JavaScript
- HTML5
- CSS3
- Vite
- React Router
- React Context API
- Ticketmaster Discovery API
- Vitest
- React Testing Library
- Git and GitHub
- Vercel

## Project Structure

```text
src/
├── components/
│   ├── EventCard.jsx
│   ├── EventCard.css
│   ├── Header.jsx
│   └── Header.css
├── context/
│   └── FavoritesContext.jsx
├── pages/
│   ├── Home.jsx
│   ├── EventsList.jsx
│   ├── EventDetail.jsx
│   ├── Favorites.jsx
│   └── NotFound.jsx
├── services/
│   └── ticketmaster.js
├── tests/
│   ├── EventCard.test.jsx
│   ├── FavoritesContext.test.jsx
│   └── Favorites.test.jsx
├── App.jsx
├── main.jsx
└── setupTests.js
```

## Installation Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/lagu4ie/assignment-7-react.git
```

### 2. Open the Project Folder

```bash
cd assignment-7-react
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure the Ticketmaster API

Create a `.env` file in the project root.

Add the following variable:

```env
VITE_TICKETMASTER_API_KEY=your_ticketmaster_api_key
```

Replace the placeholder with your Ticketmaster API key.

Do not commit the `.env` file to GitHub.

Note: Vite exposes `VITE_` environment variables in the client-side bundle. Use only an API key permitted for public browser use.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173/

## Application Routes

| Route | Description |
|---|---|
| `/` | Home page |
| `/events` | Browse upcoming events |
| `/events/:id` | View individual event details |
| `/favorites` | View saved favorite events |
| `*` | Display 404 Not Found page |

## API Integration

EventFinder uses the Ticketmaster Discovery API.

API documentation:
https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/

The application uses two main API operations:

1. Fetch upcoming events.
2. Fetch details for a selected event.

API requests are handled in:

`src/services/ticketmaster.js`

The application handles unsuccessful API responses and uses React state to manage fetched event data.

## State Management

EventFinder uses both local and global React state.

### Local State

React `useState` is used to manage component-specific information, including event data and loading status.

### Global State

React Context is used to manage favorite events across multiple components.

The Favorites Context provides:

- `favorites`
- `addFavorite()`
- `removeFavorite()`
- `isFavorite()`

Favorite events are also stored in browser localStorage to preserve them between page refreshes.

## Unit Testing

The project uses Vitest and React Testing Library.

Tests cover:

### EventCard
- Displays event name.
- Displays event date.
- Displays venue information.
- Provides the correct event details link.
- Displays the Favorites button.

### Favorites Context
- Saves events successfully.
- Removes saved events.
- Updates localStorage.

### Favorites Page
- Displays a message when no favorites exist.
- Displays previously saved events.

Run all tests using:

```bash
npm test -- --run
```

At the time of MVP completion, all five automated tests passed across three test files.

## Production Build

Create a production build using:

```bash
npm run build
```

The optimized application is generated in the `dist` directory.

## Deployment

EventFinder is deployed using Vercel.

Deployment URL:
https://assignment-7-react-tau.vercel.app/

Deployment steps:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Select Vite as the framework.
4. Configure the Ticketmaster environment variable.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Deploy the application.
8. Verify that the live application works.

## Screenshots

Screenshots of the application can be added here:

- Homepage
- Events listing page
- Event details page
- Favorites page
- Mobile layout

## Known Limitations

- Events are currently displayed for New York by default.
- Category filters are not implemented yet.
- Favorites are stored locally in the user's browser.
- User accounts and authentication are not included in the MVP.
- Event availability depends on the Ticketmaster API.

## Future Improvements

Planned features for the final version include:

- Search events by city or location.
- Search events by keyword.
- Filter events by category.
- Improve event discovery and sorting.
- Add authentication and user accounts.
- Expand automated testing.
- Improve error handling and user feedback.
- Enhance the mobile user experience.

## Conclusion

EventFinder demonstrates the essential functionality of a React Single Page Application.

The MVP includes reusable React components, multiple routes, API integration, local and global state management, responsive design, automated testing, and deployment.

This application provides a working foundation for future development and additional features.

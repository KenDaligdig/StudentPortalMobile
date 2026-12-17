# Student Portal Mobile

Student Portal Mobile is an Expo/React Native application for submitting and tracking student document requests. It supports account login and registration, request creation, request details, status updates, and request deletion.

## Features

- User registration and login
- Secure token storage with Expo Secure Store
- Create document requests
- View pending, approved, and rejected requests
- Pull to refresh the request list
- Approve or reject requests when the signed-in account has review access
- Delete requests
- Android, iOS, and web support

## Request Types

- Certificate of Enrollment
- Grades Copy
- ID Replacement
- Other (custom request)

## Tech Stack

- Expo SDK 58
- React 19
- React Native 0.88
- React Navigation 7
- Expo Secure Store
- REST API

## Prerequisites

- Node.js
- npm
- Expo Go or an Android/iOS emulator
- A running backend API

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/KenDaligdig/StudentPortalMobile.git
   cd StudentPortalMobile
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the backend API in `api.js`:

   ```js
   const API = 'http://<server-ip>:8000/api';
   ```

   Replace `<server-ip>` with the LAN or host address used by the backend server. A physical device must be able to reach the API host over the local network.

## Running the App

Start the Expo development server:

```bash
npx expo start
```

Then choose one of the available options:

```bash
# Android
npx expo start --android

# iOS
npx expo start --ios

# Web
npx expo start --web
```

To stop the development server, press `Ctrl+C` in the terminal.

## API Endpoints

The app communicates with the following Laravel-style API endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/login` | Authenticate a user |
| `POST` | `/register` | Create a user account |
| `POST` | `/logout` | End the current session |
| `GET` | `/requests` | Get all visible requests |
| `POST` | `/requests` | Create a request |
| `PUT` | `/requests/{id}` | Update a request |
| `DELETE` | `/requests/{id}` | Delete a request |
| `PATCH` | `/requests/{id}/status` | Approve or reject a request |

Authenticated requests use a bearer token stored by Expo Secure Store.

## Project Structure

```text
.
|-- App.js       # Authentication flow and React Navigation setup
|-- api.js       # API base URL, bearer authentication, and HTTP requests
|-- screens.js   # Request list, details, and request form screens
|-- theme.js     # Shared colors and reusable styles
|-- index.js     # Expo app entry point
|-- app.json     # Expo application configuration
|-- assets/      # App icons and splash assets
`-- package.json # Dependencies and npm scripts
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo development server |
| `npm run android` | Start on Android |
| `npm run ios` | Start on iOS |
| `npm run web` | Start in a web browser |
| `npm run lint` | Run Expo/ESLint checks |

## Troubleshooting

### Cannot reach the server

- Confirm that the backend server is running.
- Update `API` in `api.js` with the correct host address.
- Ensure the computer and mobile device are on the same network.
- Android emulators may require the emulator host address instead of `localhost`.

### Authentication session expires

The app stores its token securely and automatically removes it after an unauthorized API response.

## License

The repository includes an MIT license. See [LICENSE](LICENSE) for details.

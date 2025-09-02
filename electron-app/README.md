# SocialSync Electron App

This is the new Electron-based version of SocialSync, migrated from PyQt5 to leverage modern web technologies.

## Technology Stack

- **Electron 28+** - Cross-platform desktop framework
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Material-UI (MUI)** - Component library
- **Redux Toolkit** - State management
- **Vite** - Build tool and dev server
- **TensorFlow.js** - Machine learning in the browser
- **face-api.js** - Face detection library

## Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.9-3.12 (for backend)
- The existing SocialSync backend running on port 8081

## Installation

1. Navigate to the electron-app directory:
```bash
cd electron-app
```

2. Install dependencies:
```bash
npm install
```

3. Ensure the Flask backend is running:
```bash
cd ../backend
python3 main.py
```

## Development

Start the development server:
```bash
npm run dev:renderer  # In one terminal - starts Vite dev server
npm run dev          # In another terminal - starts Electron
```

## Building

Build for production:
```bash
npm run build        # Build both main and renderer
npm run dist         # Package with electron-builder
```

Platform-specific builds:
```bash
npm run dist:mac     # macOS
npm run dist:win     # Windows
npm run dist:linux   # Linux
```

## Project Structure

```
electron-app/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.ts     # Main entry point
│   │   └── preload.ts  # Preload script
│   └── renderer/       # React application
│       ├── components/ # Reusable components
│       ├── pages/      # Route pages
│       ├── services/   # API services
│       ├── store/      # Redux store
│       ├── types/      # TypeScript types
│       └── styles/     # Global styles
├── dist/              # Compiled output
├── dist-electron/     # Electron build output
└── public/            # Static assets
```

## Features Implemented

### Phase 1 - Foundation ✅
- Electron main process with IPC communication
- React app with TypeScript
- Redux store for state management
- Material-UI theming with SocialSync colors
- React Router for navigation

### Phase 2 - Authentication ✅
- Login page with form validation
- Registration flow with stepper
- JWT token management
- Protected routes

### Phase 3 - Layout ✅
- Responsive sidebar navigation
- Header with notifications
- Dashboard with statistics
- Placeholder pages for all routes

### Phase 4 - API Integration ✅
- Axios-based API service
- Electron IPC for CORS bypass
- Auth service with token management
- Local and Electron store persistence

## Next Steps

### Phase 5 - Emotion Detection
- Convert TensorFlow model to TensorFlow.js format
- Implement webcam component with react-webcam
- Create emotion detection worker
- Real-time emotion overlay

### Phase 6 - Feature Implementation
- Patient management CRUD
- Session recording and playback
- Data visualization charts
- Export functionality

### Phase 7 - Polish
- Animations and transitions
- Error boundaries
- Loading states
- Offline support

## Migration Notes

### From PyQt to Electron

| PyQt Component | Electron Equivalent |
|----------------|-------------------|
| QMainWindow | React App + Electron BrowserWindow |
| QStackedWidget | React Router |
| QPushButton | MUI Button |
| QLineEdit | MUI TextField |
| QLabel | MUI Typography |
| QFrame | MUI Box/Paper |
| Signals/Slots | Redux Actions/Reducers |
| .ui files | React Components |

### API Compatibility

The Electron app uses the same Flask backend API as the PyQt version. No changes to the backend are required.

### Camera Access

- PyQt: OpenCV direct camera access
- Electron: WebRTC getUserMedia API

### File Storage

- PyQt: Direct file system access
- Electron: electron-store for preferences, IndexedDB for data

## Troubleshooting

### Backend Connection Issues
- Ensure Flask backend is running on port 8081
- Check CORS settings in backend
- Verify `.env` file exists in backend folder

### Camera Permission
- macOS: Grant camera permission in System Preferences
- Windows: Check camera privacy settings
- Linux: Ensure camera device permissions

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear build cache: `rm -rf dist dist-electron`
- Ensure correct Node.js version (18+)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
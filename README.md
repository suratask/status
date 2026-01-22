# Unified Reminders

A powerful, modern web application that combines reminders from Todoist and Apple Reminders into a single, unified interface. Built with React, TypeScript, Node.js, and featuring a beautiful UI powered by Tailwind CSS.

## Features

- **Unified View**: See all your reminders from Todoist and Apple Reminders in one place
- **Full CRUD Operations**: Create, read, update, and delete reminders across all services
- **Smart Filtering**: View reminders by today, upcoming, project, or all tasks
- **Search**: Quickly find reminders with full-text search
- **Priority Levels**: Organize tasks with 4 priority levels (Low, Medium, High, Urgent)
- **Projects & Labels**: Organize reminders with projects and tags
- **Due Dates & Times**: Set precise deadlines with date and time support
- **Automatic Sync**: Background synchronization every 5 minutes
- **Manual Sync**: Force sync with a click
- **Modern UI**: Clean, responsive interface with dark mode support
- **Real-time Updates**: Changes sync across all your devices through the connected services

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **React Query** for server state management
- **Zustand** for client state management
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma** ORM with SQLite
- **Axios** for API calls
- **node-cron** for scheduled tasks
- **tsdav** for CalDAV integration

## Prerequisites

- Node.js 18+ and npm
- A Todoist account (optional)
- An Apple ID with iCloud (optional, for Apple Reminders)

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd status
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client && npm install && cd ..
   cd server && npm install && cd ..
   ```

3. **Set up the database**
   ```bash
   cd server
   cp .env.example .env
   npx prisma db push
   npx prisma generate
   cd ..
   ```

4. **Configure environment variables**

   Edit `server/.env` and add your API credentials:

   ```env
   PORT=3001
   DATABASE_URL="file:./dev.db"

   # Todoist (get from https://todoist.com/app/settings/integrations/developer)
   TODOIST_CLIENT_ID=your_todoist_client_id
   TODOIST_CLIENT_SECRET=your_todoist_client_secret

   # Apple/iCloud CalDAV (optional)
   CALDAV_URL=https://caldav.icloud.com
   CALDAV_USERNAME=your_icloud_email
   CALDAV_PASSWORD=your_app_specific_password
   ```

## Getting API Credentials

### Todoist API Token

1. Go to [Todoist Settings > Integrations > Developer](https://todoist.com/app/settings/integrations/developer)
2. Scroll down to "API token"
3. Copy your API token
4. Enter it in the app's Settings page

### Apple Reminders (CalDAV)

1. Go to [Apple ID Settings](https://appleid.apple.com/account/manage)
2. Under "Sign-In and Security", select "App-Specific Passwords"
3. Generate a new app-specific password
4. Use these credentials in the app's Settings page:
   - CalDAV URL: `https://caldav.icloud.com`
   - Username: Your iCloud email
   - Password: The app-specific password you generated

## Running the App

### Development Mode

Run both frontend and backend concurrently:

```bash
npm run dev
```

This will start:
- Backend server on http://localhost:3001
- Frontend dev server on http://localhost:3000

### Production Build

```bash
npm run build
npm start
```

## Usage

### Initial Setup

1. Open the app at http://localhost:3000
2. Click the Settings icon (⚙️) in the header
3. Add your Todoist API token and/or Apple CalDAV credentials
4. Click "Save Settings"
5. Click the sync button (🔄) to perform initial sync

### Creating Reminders

1. Click "New Reminder" button
2. Fill in the details:
   - Title (required)
   - Description (optional)
   - Due date and time
   - Priority level
   - Project assignment
   - Source (where to create it: Todoist, Apple, or Local)
3. Click "Create Reminder"

### Managing Reminders

- **Complete a task**: Click the checkbox
- **Edit a reminder**: Click the edit icon (appears on hover)
- **Delete a reminder**: Click the delete icon (appears on hover)
- **Search**: Use the search bar in the header
- **Filter by view**: Use the sidebar to filter by All, Today, Upcoming, or Project
- **Sync**: Click the refresh icon to manually sync

### Views

- **All Tasks**: Shows all reminders from all sources
- **Today**: Shows tasks due today
- **Upcoming**: Shows tasks due in the next 7 days
- **Projects**: Shows tasks organized by project
- **Calendar**: Calendar view of all reminders (coming soon)

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── ui/         # Base UI components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── ReminderItem.tsx
│   │   │   ├── ReminderList.tsx
│   │   │   ├── ReminderDialog.tsx
│   │   │   └── Settings.tsx
│   │   ├── lib/            # Utilities and API client
│   │   ├── store/          # Zustand store
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   │   ├── todoist.ts
│   │   │   ├── apple.ts
│   │   │   └── sync.ts
│   │   ├── types/          # TypeScript types
│   │   └── index.ts
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
│
└── package.json            # Root package.json
```

## API Endpoints

### Reminders
- `GET /api/reminders` - Get all reminders (with filters)
- `GET /api/reminders/:id` - Get a single reminder
- `POST /api/reminders` - Create a new reminder
- `PUT /api/reminders/:id` - Update a reminder
- `DELETE /api/reminders/:id` - Delete a reminder
- `GET /api/reminders/filter/today` - Get today's reminders
- `GET /api/reminders/filter/upcoming` - Get upcoming reminders

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get a single project with reminders

### Labels
- `GET /api/labels` - Get all labels

### Sync
- `POST /api/sync/all` - Sync all sources
- `POST /api/sync/todoist` - Sync Todoist only
- `POST /api/sync/apple` - Sync Apple Reminders only
- `GET /api/sync/status` - Get sync status

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings

## Troubleshooting

### Sync Issues

If reminders aren't syncing:
1. Check your API credentials in Settings
2. Click the manual sync button
3. Check the browser console and server logs for errors

### Apple Reminders Not Working

- Ensure you're using an app-specific password (not your regular Apple ID password)
- Verify the CalDAV URL is correct: `https://caldav.icloud.com`
- Check that your iCloud account has Reminders enabled

### Database Issues

If you need to reset the database:
```bash
cd server
rm dev.db
npx prisma db push
```

## Future Enhancements

- [ ] Calendar view for reminders
- [ ] Notification system for due reminders
- [ ] Recurring reminders support
- [ ] Subtasks/checklist items
- [ ] Drag and drop reordering
- [ ] Keyboard shortcuts
- [ ] Mobile apps (React Native)
- [ ] Google Tasks integration
- [ ] Microsoft To Do integration
- [ ] Collaboration features
- [ ] Analytics and productivity insights

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

Built with ❤️ using React, TypeScript, and Node.js

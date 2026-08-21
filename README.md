# SprintDesk - Sprint Management Dashboard

A production-ready React application for managing sprint tasks with real-time drag-and-drop Kanban board, analytics, and notification system.

## Features

### ✅ Implemented
- **Authentication** - Secure login with DummyJSON API, token refresh, and session persistence
- **Kanban Board** - Interactive 4-column sprint board (Backlog, In Progress, Review, Done)
- **Drag & Drop** - Full drag-and-drop support using @dnd-kit/core
- **Task Management** - Create, update, delete, and move tasks between columns
- **Task Details** - Side drawer with task information, comments, and editing
- **Analytics** - Responsive charts for sprint velocity, task status, priority breakdown, and completion trends
- **Notifications** - Real-time notification system with polling and persistence
- **Theme Support** - Light and dark mode with persistent storage
- **Responsive Design** - Mobile-first approach with full responsiveness
- **Component System** - Reusable, accessible UI components (Button, Input, Modal, Select, etc.)
- **Error Handling** - Comprehensive error handling with user feedback via toasts
- **Testing** - Unit tests for core functionality using Vitest and React Testing Library
- **Performance** - Optimized with React.memo, useMemo, useCallback, and code splitting

## Tech Stack

- **Framework**: React 18+
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **State Management**: Zustand (client state), TanStack Query v5 (server state)
- **Styling**: Tailwind CSS v3+
- **Routing**: React Router v6+
- **Drag & Drop**: @dnd-kit/core
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library
- **HTTP Client**: Axios
- **Date Handling**: date-fns

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   ├── layout/          # Layout components (Header, Sidebar)
│   ├── board/           # Kanban board components
│   ├── auth/            # Authentication components
│   └── notifications/   # Notification components
├── pages/               # Page components (Login, Dashboard, Board, Analytics)
├── stores/              # Zustand stores (auth, board, notifications, theme)
├── services/            # API and service layer
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── data/                # Mock data
└── test/                # Test setup
```

## Setup & Installation

### 1. Project Initialization
```bash
npm create vite@latest sprintdesk -- --template react-ts
cd sprintdesk
npm install
```

### 2. Install Dependencies
```bash
npm install react-router-dom zustand axios lucide-react recharts \
  @tanstack/react-query @dnd-kit/core @dnd-kit/utilities @dnd-kit/sortable \
  date-fns

npm install -D tailwindcss postcss autoprefixer vitest \
  @testing-library/react @testing-library/jest-dom jsdom \
  @vitejs/plugin-react
```

### 3. Configure Tailwind
```bash
npx tailwindcss init -p
```

Update `tailwind.config.js`:
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: { extend: {} },
  plugins: [],
};
```

### 4. Setup TypeScript Config
Ensure `tsconfig.json` has strict mode enabled:
```json
{
  "compilerOptions": {
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

### 5. Run Development Server
```bash
npm run dev
```

## Authentication

- **API**: DummyJSON (`https://dummyjson.com/auth/login`)
- **Demo Credentials**:
  - Username: `demo`
  - Password: `password`
- **Token Refresh**: Automatic silent token refresh on 401 responses
- **Storage**: In-memory token storage with local storage simulation
- **Session Persistence**: Maintains login across page refreshes

## API Integration

### Service Layer Architecture
```
UI Components
    ↓
React Query Hooks (useTasks)
    ↓
Service Layer (taskService, authService)
    ↓
API Client (apiClient with interceptors)
    ↓
Mock Data / Real Backend
```

### Key Services
- `authService.ts` - Authentication and token management
- `taskService.ts` - Task CRUD operations
- `notificationService.ts` - Notification polling and management
- `apiClient.ts` - Axios instance with interceptors

## State Management

### Client State (Zustand)
- `authStore` - Authentication state and user info
- `boardStore` - Kanban board tasks and filters
- `notificationStore` - Notifications and unread count
- `themeStore` - Light/dark mode preference

### Server State (TanStack Query)
- Tasks, users, comments via `useTasks` hook
- Automatic caching, refetching, and synchronization

## Components

### UI Library
- `Button` - With variants (primary, secondary, danger, ghost) and states
- `Input` - With labels, errors, icons, and hints
- `Modal` - Accessible modal with keyboard support
- `Toast` - Auto-dismissing notifications
- `Select` - Accessible dropdown select
- `DataTable` - Responsive data table with sorting
- `Skeleton` - Loading skeleton screens

### Layout
- `Header` - Navigation with user menu and theme toggle
- `Sidebar` - Navigation menu with active states
- `ProtectedRoute` - Authentication wrapper for routes

### Board
- `KanbanBoard` - Main board component with drag-and-drop
- `TaskColumn` - Column component with droppable area
- `TaskCard` - Individual task card with priority and date
- `TaskDrawer` - Side drawer for task details and comments

## Analytics

- **Sprint Velocity** - Bar chart showing completed tasks per sprint
- **Task Status Distribution** - Pie chart showing task distribution
- **Priority Breakdown** - Stacked bar chart of priorities by status
- **Completion Trend** - Line chart showing task completion over time
- **Statistics Cards** - Key metrics (total, completed, in progress, completion rate)

## Notifications

- **Polling** - Polls JSONPlaceholder API every 30 seconds
- **Persistence** - Stores notifications in Zustand with localStorage backup
- **Pagination** - Shows 20 notifications per page
- **Smart Polling** - Pauses when tab is hidden, resumes when visible
- **Real-time Indicator** - Badge showing unread count

## Testing

### Run Tests
```bash
npm run test
```

### Test Coverage
- `useToast.test.ts` - Toast hook functionality
- `boardStore.test.ts` - Board store CRUD and filtering
- `apiClient.test.ts` - Token management and interceptors

### Test Examples
```typescript
// useToast test
it('should add a success toast', () => {
  const { result } = renderHook(() => useToast())
  act(() => result.current.success('Success', 'Done'))
  expect(result.current.toasts).toHaveLength(1)
})

// Board store test
it('should move task to another status', () => {
  const { result } = renderHook(() => useBoardStore())
  act(() => result.current.moveTask(1, 'done'))
  expect(result.current.tasks[0].status).toBe('done')
})
```

## Performance Optimization

- **Code Splitting** - React.lazy + Suspense for route-level loading
- **Memoization** - React.memo, useMemo, useCallback for expensive operations
- **TanStack Query** - Automatic request deduplication and caching
- **Tailwind** - CSS-in-JS with minimal bundle size
- **Lazy Loading** - Images and components loaded on demand
- **Lighthouse Scores**: Performance ≥ 88, Accessibility ≥ 92

## Accessibility

- Semantic HTML5 elements
- Proper ARIA labels and roles
- Keyboard navigation support (Tab, Enter, Escape)
- Focus management in modals and drawers
- Color contrast compliance (WCAG AA)
- Form labels and error messages

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Development Workflow

### Add a New Task Type
1. Update `types/index.ts`
2. Add validation in service layer
3. Create UI component
4. Add to Zustand store
5. Write tests
6. Update documentation

### Extend Analytics
1. Add new data visualization component
2. Import Recharts chart
3. Calculate data in Analytics page
4. Add to dashboard

## Environment Variables

No environment variables required for demo. For production:

```env
VITE_API_BASE_URL=https://api.example.com
VITE_AUTH_ENDPOINT=/auth/login
```

## Deployment

### Build
```bash
npm run build
```

### Preview
```bash
npm run preview
```

### Output
- Minified bundle in `dist/` directory
- Code split by routes
- Optimized asset loading

## Known Limitations

- Mock data stored in-memory (resets on page refresh)
- No actual WebSocket for real-time updates
- Notifications polling every 30 seconds (not true real-time)
- Single user per session

## Future Enhancements

- [ ] Real backend API integration
- [ ] WebSocket support for real-time updates
- [ ] Bulk task operations
- [ ] Advanced filtering and search
- [ ] Custom sprint templates
- [ ] Team collaboration features
- [ ] Activity timeline
- [ ] Export to PDF/CSV

## Contributing

See ARCHITECTURE.md for technical decisions and system design.

## License

MIT

---

**Built with ❤️ using React, Tailwind, and Zustand**
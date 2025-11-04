# SmartScan Frontend

React + Vite + TailwindCSS frontend for SmartScan medical imaging platform.

## Development

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Project Structure

```
src/
├── pages/
│   ├── Login.jsx          # Authentication page
│   ├── Dashboard.jsx      # Main dashboard with statistics
│   ├── UploadPage.jsx     # Scan upload interface
│   └── ResultPage.jsx     # Analysis results display
├── components/
│   ├── Navbar.jsx         # Navigation component
│   ├── HeatmapDisplay.jsx # Grad-CAM visualization
│   └── RiskChart.jsx      # Analytics charts (Recharts)
├── App.jsx                # Main router
├── main.jsx               # Entry point
└── index.css              # Global styles + TailwindCSS
```

## Environment Variables

Create `.env` file for production:

```env
VITE_API_URL=http://localhost:5000
```

Update API calls in components to use:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

## Routing

- `/login` - Authentication page
- `/dashboard` - Main triage dashboard
- `/upload` - Upload new medical scan
- `/result/:id` - View analysis results

All routes except `/login` require authentication (redirects to login if not authenticated).

## State Management

Currently uses:
- React useState/useEffect hooks
- localStorage for token persistence

For larger applications, consider:
- React Context API
- Redux Toolkit
- Zustand

## Styling

### TailwindCSS Custom Classes

Defined in `index.css`:

```css
.btn-primary      /* Navy button with hover effects */
.btn-secondary    /* Steel grey button */
.card            /* White card with shadow */
.input-field     /* Form input with focus ring */
.badge-high      /* Red urgency badge */
.badge-medium    /* Yellow urgency badge */
.badge-low       /* Green urgency badge */
```

### Color Palette

```javascript
navy: {
  900: '#0D1B2A',  // Primary dark
  800: '#1B263B',  // Secondary dark
  700: '#415A77',  // Accent
},
steel: '#778DA9',   // Links/secondary text
cream: '#E0E1DD',   // Background
```

## Components

### Navbar
- Logo with navigation
- Active route highlighting
- User info display
- Logout functionality

### HeatmapDisplay
- Side-by-side original vs Grad-CAM
- Urgency color-coded borders
- Confidence metrics
- Color legend for heatmap interpretation

### RiskChart
- Pie chart for urgency distribution
- Bar chart for disease types
- Responsive design with Recharts

## API Integration

All API calls use Axios with JWT token:

```javascript
const token = localStorage.getItem('token');
const config = {
  headers: { Authorization: `Bearer ${token}` }
};

axios.get(`${API_URL}/api/endpoint`, config);
```

## Animations

Uses Framer Motion for smooth transitions:

```javascript
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  {/* Content */}
</motion.div>
```

## Icons

Uses Lucide React for consistent iconography:

```javascript
import { Upload, Activity, AlertCircle } from 'lucide-react';
```

## Responsive Design

Mobile-first approach with Tailwind breakpoints:
- `sm:` 640px
- `md:` 768px
- `lg:` 1024px
- `xl:` 1280px

## Performance Optimization

1. **Code Splitting**: Routes lazy-loaded via React Router
2. **Image Optimization**: Images served via backend static routes
3. **Memoization**: Use `React.memo()` for expensive components
4. **Bundle Size**: Vite tree-shaking removes unused code

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile: iOS 12+, Android 8+

## Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast ratios meet WCAG AA

## Testing

### Unit Tests (Coming Soon)
```bash
npm run test
```

### E2E Tests (Coming Soon)
```bash
npm run test:e2e
```

## Deployment

### Vercel
```bash
npm run build
vercel --prod
```

### Netlify
```bash
npm run build
# Deploy 'dist' folder
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## Troubleshooting

### Issue: API calls fail with CORS error
- Ensure backend has CORS enabled
- Check Vite proxy configuration in `vite.config.js`

### Issue: Build fails with memory error
```bash
# Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Issue: Images not loading
- Check API_URL configuration
- Verify backend static file routes are accessible

## Contributing

1. Follow existing code style (ESLint + Prettier)
2. Use functional components with hooks
3. Add PropTypes for type checking
4. Write descriptive commit messages

## Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [TailwindCSS Docs](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Recharts](https://recharts.org)

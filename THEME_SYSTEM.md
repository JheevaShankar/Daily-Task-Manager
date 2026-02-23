# Multi-Theme System Documentation

## Overview

The Daily Task Manager now features a comprehensive multi-theme system with three distinct themes:
- **Dark Theme** - Premium dark mode (default)
- **Glass Theme** - Glassmorphism with frosted glass effects
- **Neon Theme** - Cyberpunk neon glow aesthetic

## Theme Architecture

### ThemeContext (`src/context/ThemeContext.jsx`)

The theme system is managed through React Context:

```jsx
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { currentTheme, setTheme, themes } = useTheme();
  
  // Change theme
  setTheme(themes.GLASS); // or themes.DARK, themes.NEON
}
```

#### Available Themes:
- `themes.DARK` - "dark"
- `themes.GLASS` - "glass"
- `themes.NEON` - "neon"

### Theme Persistence

Themes are automatically saved to `localStorage` and persist across sessions.

## Theme Characteristics

### 🌑 Dark Theme (Default)

**Colors:**
- Background: `bg-slate-900`
- Cards: `bg-slate-800`
- Borders: `border-slate-700`
- Text: `text-slate-200`
- Primary: `sky-400`

**Use Cases:**
- Default theme for all users
- Professional appearance
- Reduced eye strain
- Low power consumption (OLED screens)

### ✨ Glass Theme

**Characteristics:**
- Glassmorphism effects with `backdrop-blur-lg`
- Semi-transparent backgrounds `bg-white/10`
- Frosted glass borders `border-white/20`
- Soft gradient background
- Elevated, floating appearance

**CSS Implementation:**
```css
.glass .card {
  @apply bg-white/10 backdrop-blur-lg border-white/20 shadow-xl;
}
```

**Use Cases:**
- Modern, iOS-inspired aesthetic
- Layered UI presentations
- Visual depth and hierarchy
- Creative/design-focused users

### ⚡ Neon Theme

**Characteristics:**
- Deep black background `#020617`
- Cyan neon primary `#22D3EE`
- Purple secondary `#A78BFA`
- Pink accent `#F472B6`
- Glowing effects with box-shadow
- Cyberpunk aesthetic

**Glow Effects:**
```css
.neon .card {
  box-shadow: 0 0 10px rgba(34, 211, 238, 0.3),
              inset 0 0 20px rgba(34, 211, 238, 0.05);
}
```

**Use Cases:**
- Gaming/tech enthusiasts
- High-contrast preference
- Night-time usage
- Distinctive brand identity

## Theme Switcher Component

Located in `Header.jsx`, provides dropdown menu to switch between themes:

```jsx
<button onClick={() => setTheme(themes.GLASS)}>
  <Sparkles /> Glass
</button>
```

**Icons:**
- Dark: `Moon` (lucide-react)
- Glass: `Sparkles`
- Neon: `Zap`

## Reusable UI Components

All components in `src/components/ui/` support all three themes automatically.

### Button Component

```jsx
import { Button } from './components/ui';

<Button variant="primary" size="md" icon={SaveIcon}>
  Save Changes
</Button>
```

**Variants:**
- `primary` - Sky blue (cyan in neon)
- `secondary` - Slate gray
- `danger` - Red (pink in neon)
- `outline` - Transparent with border
- `ghost` - Transparent hover effect

**Sizes:** `sm`, `md`, `lg`

### Modal Component

```jsx
import { Modal } from './components/ui';

<Modal 
  isOpen={isOpen} 
  onClose={handleClose}
  title="Edit Task"
  size="lg"
  footer={<Button>Save</Button>}
>
  <p>Modal content...</p>
</Modal>
```

**Features:**
- Smooth scale + fade animations
- Backdrop blur overlay
- Keyboard (ESC) support
- Click-outside to close
- Sizes: `sm`, `md`, `lg`, `xl`, `full`

### DashboardCard Component

```jsx
import { DashboardCard } from './components/ui';

<DashboardCard 
  title="Active Tasks" 
  icon={CheckCircle}
  subtitle="Last updated 2 mins ago"
>
  <TaskList />
</DashboardCard>
```

### SummaryCard Component

```jsx
import { SummaryCard } from './components/ui';

<SummaryCard
  title="Total Tasks"
  value="24"
  icon={ClipboardCheck}
  color="blue"
  trend={{ direction: 'up', value: '+12%' }}
  description="vs last week"
/>
```

**Colors:** `blue`, `green`, `yellow`, `red`, `purple`

### Badge Component

```jsx
import { Badge } from './components/ui';

<Badge variant="success" size="md" icon={Check}>
  Completed
</Badge>
```

**Variants:** `default`, `primary`, `success`, `warning`, `danger`, `purple`

## CSS Utilities

### Animations

```css
.animate-fadeIn      /* Fade in animation */
.animate-slideInRight /* Slide from right */
.animate-slideInLeft  /* Slide from left */
.animate-scaleIn     /* Scale up animation */
.animate-pulse-glow  /* Pulsing glow effect */
.animate-float       /* Floating animation */
.animate-shake       /* Shake animation */
```

### Common Patterns

```css
/* Hover scale effect */
hover:scale-[1.02]

/* Transition all properties */
transition-all duration-200

/* Focus ring */
focus:ring-2 focus:ring-sky-400

/* Backdrop blur */
backdrop-blur-lg
backdrop-blur-md
```

## Theme-Specific Overrides

### Glass Theme Overrides

Glass theme automatically applies these overrides:
- All `bg-slate-800` → `bg-white/10 backdrop-blur-lg`
- All `border-slate-700` → `border-white/20`
- Text colors adjusted for better contrast on glass

### Neon Theme Overrides

Neon theme automatically applies these overrides:
- All `bg-slate-800` → `bg-slate-950` with glow effects
- All `text-sky-400` → `text-cyan-400` with text-shadow
- All primary colors get neon glow `box-shadow`
- Borders become glowing outlines

## Implementation Best Practices

### 1. Use Theme-Aware Colors

✅ **Good:**
```jsx
className="bg-slate-800 text-slate-200"
// Automatically adapts to all themes
```

❌ **Avoid:**
```jsx
className="bg-gray-800 text-white"
// Won't adapt to theme changes
```

### 2. Use Semantic Class Names

✅ **Good:**
```jsx
className="btn-primary"
// Theme system handles styling
```

❌ **Avoid:**
```jsx
className="bg-blue-500 hover:bg-blue-600"
// Fixed colors don't adapt
```

### 3. Leverage Reusable Components

✅ **Good:**
```jsx
import { Button } from './components/ui';
<Button variant="primary">Click Me</Button>
```

❌ **Avoid:**
```jsx
<button className="px-4 py-2 bg-sky-400...">Click Me</button>
```

### 4. Add Animations Thoughtfully

✅ **Good:**
```jsx
className="transition-all duration-200 hover:scale-[1.02]"
```

❌ **Avoid:**
```jsx
className="transition-all duration-1000 hover:scale-150"
// Too slow and jarring
```

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS 15+)
- Backdrop-blur requires modern browser

## Performance Considerations

- Theme switching is instant (CSS class change)
- No runtime style recalculation
- Backdrop-blur may impact performance on low-end devices
- Neon glow effects use GPU-accelerated box-shadow

## Accessibility

- All themes maintain WCAG AA contrast ratios
- Focus states visible in all themes
- Color not used as sole indicator
- Keyboard navigation fully supported

## Future Enhancements

Potential additions:
- Custom theme builder
- Additional preset themes (Light, High Contrast)
- Per-component theme overrides
- Theme transition animations
- System preference auto-detection

## Troubleshooting

### Theme not applying?
Check that `ThemeProvider` wraps your app in `main.jsx`

### Colors not changing?
Ensure you're using theme-aware color classes (`slate-*`, `sky-*`)

### Blur effects not working?
Check browser support for `backdrop-filter`

### Neon glow not visible?
Verify element has appropriate background contrast

## Code Examples

See the following files for implementation examples:
- `src/components/Header.jsx` - Theme switcher
- `src/components/ui/Button.jsx` - Themed button component
- `src/components/TaskCard.jsx` - Complex themed component
- `src/index.css` - Theme-specific styles

---

**Version:** 2.0.0  
**Last Updated:** February 2026  
**Maintainer:** Frontend Team

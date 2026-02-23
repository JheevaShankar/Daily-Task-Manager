# 🎨 Theme System - Quick Reference

## 🚀 Quick Start

### Import Theme Hook
```jsx
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { currentTheme, setTheme, themes } = useTheme();
  // ...
}
```

### Change Theme
```jsx
setTheme(themes.DARK);   // Dark theme
setTheme(themes.GLASS);  // Glass theme
setTheme(themes.NEON);   // Neon theme
```

## 📦 Import UI Components

```jsx
// Import all at once
import { Button, Modal, DashboardCard, SummaryCard, Badge } from './components/ui';

// Or individually
import Button from './components/ui/Button';
import Modal from './components/ui/Modal';
```

## 🔘 Button Component

```jsx
<Button 
  variant="primary"     // primary | secondary | danger | outline | ghost
  size="md"            // sm | md | lg
  icon={SaveIcon}
  iconPosition="left"   // left | right
  loading={false}
  disabled={false}
  onClick={handleClick}
>
  Click Me
</Button>
```

## 🪟 Modal Component

```jsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="My Modal"
  size="md"              // sm | md | lg | xl | full
  closeOnOverlayClick={true}
  footer={<Button>Save</Button>}
>
  <p>Modal content</p>
</Modal>
```

## 📊 SummaryCard Component

```jsx
<SummaryCard
  title="Total Tasks"
  value="156"
  icon={CheckIcon}
  color="blue"           // blue | green | yellow | red | purple
  trend={{ direction: 'up', value: '+12%' }}
  description="vs last week"
/>
```

## 🏷️ Badge Component

```jsx
<Badge 
  variant="success"      // default | primary | success | warning | danger | purple
  size="md"             // sm | md | lg
  icon={CheckIcon}
>
  Completed
</Badge>
```

## 📦 DashboardCard Component

```jsx
<DashboardCard
  title="Card Title"
  subtitle="Subtitle"
  icon={InfoIcon}
  action={<Button size="sm">Action</Button>}
>
  <p>Card content</p>
</DashboardCard>
```

## 🎨 Theme Colors

### Dark Theme
```css
bg-slate-900    /* Background */
bg-slate-800    /* Cards */
bg-slate-700    /* Inputs, secondary */
text-slate-200  /* Primary text */
text-slate-400  /* Secondary text */
text-sky-400    /* Primary accent */
```

### Glass Theme
```css
bg-white/10 backdrop-blur-lg    /* Glass cards */
border-white/20                 /* Glass borders */
/* Auto-applied to slate colors */
```

### Neon Theme
```css
bg-slate-950           /* Background */
text-cyan-400          /* Primary text */
border-cyan-400/40     /* Borders */
/* Adds glow effects automatically */
```

## ✨ Animations

```jsx
className="animate-fadeIn"        // Fade in
className="animate-slideInRight"  // Slide from right
className="animate-slideInLeft"   // Slide from left
className="animate-scaleIn"       // Scale up
className="animate-pulse-glow"    // Pulsing glow
className="animate-float"         // Floating
className="animate-shake"         // Shake

// Common patterns
className="transition-all duration-200 hover:scale-[1.02]"
className="hover:shadow-lg hover:scale-[1.01]"
```

## 💅 Utility Classes

```css
/* Buttons */
.btn-primary
.btn-secondary
.btn-danger

/* Input */
.input

/* Card */
.card
```

## 🎯 Common Patterns

### Hover Effect
```jsx
className="transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
```

### Focus Ring
```jsx
className="focus:outline-none focus:ring-2 focus:ring-sky-400"
```

### Glassmorphism
```jsx
className="bg-white/10 backdrop-blur-lg border border-white/20"
```

### Neon Glow (manual)
```jsx
style={{ boxShadow: '0 0 20px rgba(34, 211, 238, 0.5)' }}
```

## 🔧 Tailwind Classes Reference

### Backgrounds
- `bg-slate-900` `bg-slate-800` `bg-slate-700`
- `bg-sky-400` `bg-green-500` `bg-yellow-400` `bg-red-500`

### Text Colors
- `text-white` `text-slate-200` `text-slate-400`
- `text-sky-400` `text-green-400` `text-yellow-400` `text-red-400`

### Borders
- `border-slate-700` `border-slate-600`
- `border-sky-400` `border-white/20`

### Opacity
- `bg-sky-400/10` `bg-sky-400/20` (10%, 20% opacity)
- `border-sky-400/30` (30% opacity)

### Spacing
- `p-2` `p-4` `p-6` (padding)
- `gap-2` `gap-4` `gap-6` (grid/flex gap)
- `rounded-lg` `rounded-xl` `rounded-2xl`

### Hover States
- `hover:bg-slate-700` `hover:scale-[1.02]`
- `hover:shadow-lg` `hover:shadow-md`

## 📱 Responsive Design

```jsx
className="
  grid 
  grid-cols-1         /* Mobile: 1 column */
  md:grid-cols-2      /* Tablet: 2 columns */
  lg:grid-cols-3      /* Desktop: 3 columns */
"
```

## 🎬 Framer Motion

```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.1 }}
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
  Content
</motion.div>
```

## 🐛 Common Issues

### Theme not changing?
✅ Ensure ThemeProvider wraps your app
✅ Use theme-aware colors (slate-*, not gray-*)

### Blur not working?
✅ Check browser support for backdrop-filter
✅ Ensure element has background

### Glow not visible?
✅ Verify sufficient background contrast
✅ Check neon theme is active

## 📚 Resources

- Full docs: `THEME_SYSTEM.md`
- Component showcase: `ThemeShowcase.jsx`
- Tailwind CSS: https://tailwindcss.com
- Lucide Icons: https://lucide.dev
- Framer Motion: https://www.framer.com/motion

---

**Updated:** February 2026

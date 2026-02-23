# 🔄 Migration Guide - Upgrading to New UI Components

## Overview

This guide helps you migrate existing components to use the new reusable UI components and theme system.

## Quick Migration Checklist

- [ ] Replace custom buttons with `<Button>` component
- [ ] Replace modals with `<Modal>` component
- [ ] Update color classes to theme-aware palette
- [ ] Use `<Badge>` for status indicators
- [ ] Use `<SummaryCard>` for metrics
- [ ] Test in all three themes (Dark, Glass, Neon)

## 1. Migrating Buttons

### ❌ Before (Custom Button)
```jsx
<button 
  onClick={handleSave}
  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
>
  Save Task
</button>
```

### ✅ After (Using Button Component)
```jsx
import { Button } from './components/ui';

<Button 
  variant="primary"
  onClick={handleSave}
  icon={Save}
>
  Save Task
</Button>
```

### Common Button Patterns

#### Save/Submit Buttons
```jsx
// Before
<button className="bg-blue-500 text-white px-4 py-2 rounded">Save</button>

// After
<Button variant="primary" icon={Save}>Save</Button>
```

#### Delete/Danger Buttons
```jsx
// Before
<button className="bg-red-500 text-white px-4 py-2 rounded">Delete</button>

// After
<Button variant="danger" icon={Trash2}>Delete</Button>
```

#### Cancel/Secondary Buttons
```jsx
// Before
<button className="bg-gray-600 text-white px-4 py-2 rounded">Cancel</button>

// After
<Button variant="secondary">Cancel</Button>
```

## 2. Migrating Modals

### ❌ Before (Custom Modal)
```jsx
{isOpen && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
    <div className="bg-white rounded-lg p-6 max-w-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Edit Task</h2>
        <button onClick={onClose}>✕</button>
      </div>
      <div>{children}</div>
      <div className="flex gap-2 mt-4">
        <button onClick={onClose}>Cancel</button>
        <button onClick={onSave}>Save</button>
      </div>
    </div>
  </div>
)}
```

### ✅ After (Using Modal Component)
```jsx
import { Modal, Button } from './components/ui';

<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Edit Task"
  size="lg"
  footer={
    <>
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="primary" onClick={onSave}>Save</Button>
    </>
  }
>
  {children}
</Modal>
```

## 3. Migrating Color Classes

### Background Colors
```jsx
// ❌ Before (won't adapt to themes)
className="bg-gray-800"
className="bg-gray-700"

// ✅ After (theme-aware)
className="bg-slate-800"
className="bg-slate-700"
```

### Text Colors
```jsx
// ❌ Before
className="text-gray-300"
className="text-blue-500"

// ✅ After
className="text-slate-300"
className="text-sky-400"
```

### Border Colors
```jsx
// ❌ Before
className="border-gray-600"

// ✅ After
className="border-slate-700"
```

## 4. Migrating Status Badges

### ❌ Before (Custom Badge)
```jsx
<span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
  Completed
</span>
```

### ✅ After (Using Badge Component)
```jsx
import { Badge } from './components/ui';

<Badge variant="success" icon={Check}>
  Completed
</Badge>
```

### Status Badge Mapping
```jsx
// High Priority
<Badge variant="danger">High Priority</Badge>

// Medium Priority
<Badge variant="warning">Medium Priority</Badge>

// Low Priority
<Badge variant="success">Low Priority</Badge>

// In Progress
<Badge variant="primary">In Progress</Badge>

// Completed
<Badge variant="success" icon={Check}>Completed</Badge>
```

## 5. Migrating Summary/Stats Cards

### ❌ Before (Custom Stats Card)
```jsx
<div className="bg-white rounded-lg p-4 shadow">
  <div className="flex justify-between items-center">
    <div>
      <p className="text-gray-600 text-sm">Total Tasks</p>
      <p className="text-3xl font-bold">42</p>
    </div>
    <div className="bg-blue-100 p-3 rounded-lg">
      <CheckIcon className="text-blue-600" size={24} />
    </div>
  </div>
</div>
```

### ✅ After (Using SummaryCard)
```jsx
import { SummaryCard } from './components/ui';

<SummaryCard
  title="Total Tasks"
  value="42"
  icon={CheckCircle}
  color="blue"
  trend={{ direction: 'up', value: '+12%' }}
  description="vs last week"
/>
```

## 6. Migrating Container Cards

### ❌ Before (Custom Card)
```jsx
<div className="bg-white rounded-xl shadow-lg p-6">
  <h3 className="text-xl font-bold mb-4">Recent Tasks</h3>
  <div>{content}</div>
</div>
```

### ✅ After (Using DashboardCard)
```jsx
import { DashboardCard } from './components/ui';

<DashboardCard 
  title="Recent Tasks"
  icon={List}
  action={<Button size="sm">View All</Button>}
>
  {content}
</DashboardCard>
```

## 7. Adding Hover Effects

### Simple Hover Scale
```jsx
// Add to any element
className="transition-all duration-200 hover:scale-[1.02]"
```

### Hover with Shadow
```jsx
className="transition-all duration-200 hover:scale-[1.01] hover:shadow-lg"
```

### Button Hover (built-in)
```jsx
// Button component includes hover effects automatically
<Button variant="primary">Click Me</Button>
```

## 8. Adding Animations

### Fade In on Mount
```jsx
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
>
  Content
</motion.div>
```

### Using CSS Animation Classes
```jsx
className="animate-fadeIn"
className="animate-slideInRight"
className="animate-scaleIn"
```

## 9. Theme-Aware Icons

### ❌ Before (Fixed Color)
```jsx
<CheckIcon className="text-blue-500" size={20} />
```

### ✅ After (Theme-Aware)
```jsx
<CheckIcon className="text-sky-400" size={20} />
// Automatically becomes cyan in neon theme
```

## 10. Form Inputs

### Using the Input Utility Class
```jsx
// ❌ Before
<input 
  type="text"
  className="w-full px-3 py-2 border border-gray-300 rounded"
/>

// ✅ After
<input 
  type="text"
  className="input"
/>
```

The `.input` class includes:
- Theme-aware background
- Proper borders
- Focus states
- Placeholder styling
- All three theme support

## 11. Complete Component Example

### ❌ Before (Old Style)
```jsx
function TaskForm({ isOpen, onClose, onSave }) {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4">Create Task</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Priority</label>
                <select className="w-full px-3 py-2 border rounded">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <button 
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded"
              >
                Cancel
              </button>
              <button 
                onClick={onSave}
                className="px-4 py-2 bg-blue-500 text-white rounded"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

### ✅ After (New Style)
```jsx
import { Modal, Button } from './components/ui';

function TaskForm({ isOpen, onClose, onSave }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Task"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onSave} icon={Plus}>
            Create Task
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            Title
          </label>
          <input type="text" className="input" />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            Priority
          </label>
          <select className="input">
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
```

## Testing Checklist

After migrating a component:

- [ ] Test in **Dark** theme
- [ ] Test in **Glass** theme
- [ ] Test in **Neon** theme
- [ ] Verify hover states work
- [ ] Test on mobile (responsive)
- [ ] Check keyboard navigation
- [ ] Verify focus states
- [ ] Test loading states (if applicable)
- [ ] Check disabled states (if applicable)

## Common Pitfalls

### ❌ Mixing Old and New Color Schemes
```jsx
// Don't mix gray-* with slate-*
className="bg-gray-800 text-slate-200" // ❌

// Use consistent palette
className="bg-slate-800 text-slate-200" // ✅
```

### ❌ Fixed Colors Instead of Theme-Aware
```jsx
// Don't use fixed hex colors
style={{ color: '#3B82F6' }} // ❌

// Use Tailwind theme colors
className="text-sky-400" // ✅
```

### ❌ Overriding Component Styles
```jsx
// Don't fight the component's built-in styles
<Button className="bg-purple-500"> // ❌

// Use the variant system
<Button variant="primary" className="bg-purple-500/10 border-purple-500"> // ✅
// Or create a new variant
```

## Benefits After Migration

✅ **Consistent Design**: All components look cohesive  
✅ **Theme Support**: Automatic adaptation to all themes  
✅ **Less Code**: Reusable components reduce duplication  
✅ **Better UX**: Smooth animations and transitions  
✅ **Maintainability**: Centralized component logic  
✅ **Accessibility**: Built-in focus states and ARIA labels  
✅ **Performance**: Optimized CSS and animations  

## Need Help?

- Check `THEME_QUICK_REFERENCE.md` for API reference
- Read `THEME_SYSTEM.md` for detailed documentation
- View `ThemeShowcase.jsx` for live examples
- Test your components in all three themes

---

**Happy Migrating! 🚀**

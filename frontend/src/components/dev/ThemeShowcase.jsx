import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Palette, CheckCircle, AlertCircle, Info, 
  Save, Trash2, Edit, Plus, X 
} from 'lucide-react';
import { Button, Modal, DashboardCard, SummaryCard, Badge } from '../ui';
import { useTheme } from '../../context/ThemeContext';

/**
 * Theme Showcase Component
 * Demonstrates all UI components across different themes
 * Useful for testing and development
 */
const ThemeShowcase = () => {
  const { currentTheme, setTheme, themes } = useTheme();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Palette size={40} className="text-sky-400" />
            <h1 className="text-4xl font-bold text-white">
              Theme Showcase
            </h1>
          </div>
          <p className="text-slate-400 text-lg">
            Current Theme: <span className="text-sky-400 font-semibold capitalize">{currentTheme}</span>
          </p>
        </motion.div>

        {/* Theme Selector */}
        <DashboardCard title="Theme Selection" icon={Palette}>
          <div className="flex flex-wrap gap-4">
            {Object.values(themes).map((theme) => (
              <Button
                key={theme}
                variant={currentTheme === theme ? 'primary' : 'secondary'}
                onClick={() => setTheme(theme)}
              >
                {theme.charAt(0).toUpperCase() + theme.slice(1)} Theme
              </Button>
            ))}
          </div>
        </DashboardCard>

        {/* Buttons Showcase */}
        <DashboardCard title="Button Variants" subtitle="All button styles and sizes">
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" icon={Save}>Primary</Button>
                <Button variant="secondary" icon={Edit}>Secondary</Button>
                <Button variant="danger" icon={Trash2}>Danger</Button>
                <Button variant="outline" icon={Plus}>Outline</Button>
                <Button variant="ghost" icon={X}>Ghost</Button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
            </div>

            {/* States */}
            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">States</h3>
              <div className="flex flex-wrap gap-3">
                <Button disabled>Disabled</Button>
                <Button loading>Loading</Button>
                <Button icon={CheckCircle} iconPosition="left">Icon Left</Button>
                <Button icon={CheckCircle} iconPosition="right">Icon Right</Button>
              </div>
            </div>
          </div>
        </DashboardCard>

        {/* Summary Cards */}
        <DashboardCard title="Summary Cards" subtitle="Metric cards with different colors">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <SummaryCard
              title="Total Tasks"
              value="156"
              icon={CheckCircle}
              color="blue"
              trend={{ direction: 'up', value: '+12%' }}
              description="vs last week"
            />
            <SummaryCard
              title="Completed"
              value="98"
              icon={CheckCircle}
              color="green"
              trend={{ direction: 'up', value: '+8%' }}
              description="Great progress!"
            />
            <SummaryCard
              title="In Progress"
              value="42"
              icon={Info}
              color="yellow"
              description="Active tasks"
            />
            <SummaryCard
              title="Overdue"
              value="16"
              icon={AlertCircle}
              color="red"
              trend={{ direction: 'down', value: '-4%' }}
              description="Reduced this week"
            />
            <SummaryCard
              title="High Priority"
              value="24"
              icon={AlertCircle}
              color="purple"
              description="Urgent attention"
            />
          </div>
        </DashboardCard>

        {/* Badges */}
        <DashboardCard title="Badge Variants" subtitle="Status indicators and labels">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="default">Default</Badge>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success" icon={CheckCircle}>Success</Badge>
                <Badge variant="warning" icon={AlertCircle}>Warning</Badge>
                <Badge variant="danger" icon={X}>Danger</Badge>
                <Badge variant="purple">Purple</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Badge size="sm">Small</Badge>
                <Badge size="md">Medium</Badge>
                <Badge size="lg">Large</Badge>
              </div>
            </div>
          </div>
        </DashboardCard>

        {/* Modal Demo */}
        <DashboardCard title="Modal Component" subtitle="Test modal with animations">
          <Button onClick={() => setShowModal(true)} icon={Edit}>
            Open Modal
          </Button>
        </DashboardCard>

        {/* Animations */}
        <DashboardCard title="Animations" subtitle="Available animation classes">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-700 rounded-lg text-center animate-fadeIn">
              <p className="text-sm text-slate-300">fadeIn</p>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg text-center animate-slideInRight">
              <p className="text-sm text-slate-300">slideInRight</p>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg text-center animate-scaleIn">
              <p className="text-sm text-slate-300">scaleIn</p>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg text-center animate-pulse-glow">
              <p className="text-sm text-slate-300">pulse-glow</p>
            </div>
          </div>
        </DashboardCard>

        {/* Color Palette */}
        <DashboardCard title="Color Palette" subtitle="Theme-aware colors">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'Slate 900', class: 'bg-slate-900', text: 'text-white' },
              { name: 'Slate 800', class: 'bg-slate-800', text: 'text-white' },
              { name: 'Slate 700', class: 'bg-slate-700', text: 'text-white' },
              { name: 'Sky 400', class: 'bg-sky-400', text: 'text-slate-900' },
              { name: 'Green 500', class: 'bg-green-500', text: 'text-white' },
              { name: 'Yellow 400', class: 'bg-yellow-400', text: 'text-slate-900' },
              { name: 'Red 500', class: 'bg-red-500', text: 'text-white' },
              { name: 'Purple 500', class: 'bg-purple-500', text: 'text-white' },
            ].map((color) => (
              <div key={color.name} className="text-center">
                <div className={`h-20 rounded-lg ${color.class} flex items-center justify-center mb-2`}>
                  <span className={`text-xs font-semibold ${color.text}`}>{color.name}</span>
                </div>
              </div>
            ))}
          </div>
        </DashboardCard>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Example Modal"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" icon={Save}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            This is an example modal that works seamlessly across all themes.
          </p>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-400">
              Example Input
            </label>
            <input
              type="text"
              className="input"
              placeholder="Type something..."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Tag 1</Badge>
            <Badge variant="primary">Tag 2</Badge>
            <Badge variant="warning">Tag 3</Badge>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ThemeShowcase;

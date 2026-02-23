import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Lock, Bell, Palette, Save, Eye, EyeOff,
  CheckCircle, XCircle, Volume2, VolumeX, Monitor,
  Moon, Sun, Zap, Shield, Key, Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme, THEMES } from '../context/ThemeContext';
import toast from 'react-hot-toast';

function Settings() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();

  // Profile settings
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  // Password change
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    email: true,
    browser: true,
    sound: true,
    taskReminders: true,
    deadlineAlerts: true,
    completionAlerts: false
  });

  // Display settings
  const [display, setDisplay] = useState({
    theme: theme,
    compactMode: false,
    showCompletedTasks: true,
    defaultView: 'dashboard'
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedNotifications = localStorage.getItem('notifications');
    const savedDisplay = localStorage.getItem('displaySettings');
    
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
    if (savedDisplay) {
      setDisplay(JSON.parse(savedDisplay));
    }
  }, []);

  const handleProfileUpdate = async () => {
    if (!profile.name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    setIsSaving(true);
    try {
      // Simulated API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update user context
      updateUser({ ...user, name: profile.name, email: profile.email });
      
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error('All password fields are required');
      return;
    }

    if (passwords.new.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (passwords.new !== passwords.confirm) {
      toast.error('New passwords do not match');
      return;
    }

    setIsSaving(true);
    try {
      // Simulated API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Password changed successfully!');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationToggle = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    localStorage.setItem('notifications', JSON.stringify(updated));
    toast.success('Notification settings updated');
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    setDisplay({ ...display, theme: newTheme });
    localStorage.setItem('displaySettings', JSON.stringify({ ...display, theme: newTheme }));
  };

  const handleDisplayToggle = (key) => {
    const updated = { ...display, [key]: !display[key] };
    setDisplay(updated);
    localStorage.setItem('displaySettings', JSON.stringify(updated));
    toast.success('Display settings updated');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      toast.error('Account deletion not implemented yet');
    }
  };

  return (
    <div className="min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-gray-400">Manage your account and preferences</p>
        </div>

        {/* Profile Settings */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/5 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-6">
            <User className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-semibold">Profile Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-400 transition-colors"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:border-cyan-400 transition-colors"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            <button
              onClick={handleProfileUpdate}
              disabled={isSaving}
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 px-6 py-3 rounded-lg transition-colors"
            >
              <Save className="w-5 h-5" />
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </motion.section>

        {/* Password Change */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-semibold">Change Password</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Current Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-12 pr-12 py-3 focus:outline-none focus:border-cyan-400 transition-colors"
                  placeholder="Enter current password"
                />
                <button
                  onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwords.new}
                  onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-12 pr-12 py-3 focus:outline-none focus:border-cyan-400 transition-colors"
                  placeholder="Enter new password (min 6 characters)"
                />
                <button
                  onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Confirm New Password</label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-12 pr-12 py-3 focus:outline-none focus:border-cyan-400 transition-colors"
                  placeholder="Confirm new password"
                />
                <button
                  onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              onClick={handlePasswordChange}
              disabled={isSaving}
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 px-6 py-3 rounded-lg transition-colors"
            >
              <Lock className="w-5 h-5" />
              {isSaving ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </motion.section>

        {/* Notification Settings */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-semibold">Notifications</h2>
          </div>

          <div className="space-y-4">
            <ToggleItem
              icon={<Mail className="w-5 h-5" />}
              label="Email Notifications"
              description="Receive email updates about your tasks"
              checked={notifications.email}
              onChange={() => handleNotificationToggle('email')}
            />

            <ToggleItem
              icon={<Monitor className="w-5 h-5" />}
              label="Browser Notifications"
              description="Show browser notifications for important updates"
              checked={notifications.browser}
              onChange={() => handleNotificationToggle('browser')}
            />

            <ToggleItem
              icon={notifications.sound ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              label="Sound Alerts"
              description="Play sound for notifications"
              checked={notifications.sound}
              onChange={() => handleNotificationToggle('sound')}
            />

            <ToggleItem
              icon={<Bell className="w-5 h-5" />}
              label="Task Reminders"
              description="Get reminders for upcoming due dates"
              checked={notifications.taskReminders}
              onChange={() => handleNotificationToggle('taskReminders')}
            />

            <ToggleItem
              icon={<Bell className="w-5 h-5" />}
              label="Deadline Alerts"
              description="Notify when tasks are approaching deadline"
              checked={notifications.deadlineAlerts}
              onChange={() => handleNotificationToggle('deadlineAlerts')}
            />

            <ToggleItem
              icon={<CheckCircle className="w-5 h-5" />}
              label="Completion Alerts"
              description="Notify when you complete tasks"
              checked={notifications.completionAlerts}
              onChange={() => handleNotificationToggle('completionAlerts')}
            />
          </div>
        </motion.section>

        {/* Display Settings */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-6">
            <Palette className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-semibold">Display & Appearance</h2>
          </div>

          <div className="space-y-6">
            {/* Theme Selector */}
            <div>
              <label className="block text-sm font-medium mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-4">
                <ThemeCard
                  icon={<Moon className="w-6 h-6" />}
                  name="Dark"
                  description="Professional & sleek"
                  active={theme === THEMES.DARK}
                  onClick={() => handleThemeChange(THEMES.DARK)}
                />
                <ThemeCard
                  icon={<Sun className="w-6 h-6" />}
                  name="Glass"
                  description="Modern glassmorphism"
                  active={theme === THEMES.GLASS}
                  onClick={() => handleThemeChange(THEMES.GLASS)}
                />
                <ThemeCard
                  icon={<Zap className="w-6 h-6" />}
                  name="Neon"
                  description="Cyberpunk vibes"
                  active={theme === THEMES.NEON}
                  onClick={() => handleThemeChange(THEMES.NEON)}
                />
              </div>
            </div>

            {/* Display Toggles */}
            <ToggleItem
              icon={<Monitor className="w-5 h-5" />}
              label="Compact Mode"
              description="Show more tasks in less space"
              checked={display.compactMode}
              onChange={() => handleDisplayToggle('compactMode')}
            />

            <ToggleItem
              icon={<CheckCircle className="w-5 h-5" />}
              label="Show Completed Tasks"
              description="Display completed tasks in task list"
              checked={display.showCompletedTasks}
              onChange={() => handleDisplayToggle('showCompletedTasks')}
            />
          </div>
        </motion.section>

        {/* Danger Zone */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-red-500/10 backdrop-blur-sm rounded-xl p-6 border border-red-500/30"
        >
          <div className="flex items-center gap-3 mb-6">
            <Trash2 className="w-6 h-6 text-red-400" />
            <h2 className="text-2xl font-semibold text-red-400">Danger Zone</h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-300">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 px-6 py-3 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Delete Account
            </button>
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}

// Toggle Item Component
function ToggleItem({ icon, label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-colors">
      <div className="flex items-start gap-3 flex-1">
        <div className="text-cyan-400 mt-1">{icon}</div>
        <div>
          <h3 className="font-medium mb-1">{label}</h3>
          <p className="text-sm text-gray-400">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          checked ? 'bg-cyan-500' : 'bg-gray-600'
        }`}
      >
        <motion.div
          className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full"
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

// Theme Card Component
function ThemeCard({ icon, name, description, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-lg border-2 transition-all ${
        active
          ? 'border-cyan-400 bg-cyan-500/20'
          : 'border-white/10 bg-white/5 hover:border-cyan-400/50'
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <div className={active ? 'text-cyan-400' : 'text-gray-400'}>{icon}</div>
        <h3 className="font-semibold">{name}</h3>
        <p className="text-xs text-gray-400 text-center">{description}</p>
        {active && <CheckCircle className="w-5 h-5 text-cyan-400 mt-2" />}
      </div>
    </button>
  );
}

export default Settings;

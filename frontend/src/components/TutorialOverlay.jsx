import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, ArrowRight, ArrowLeft, CheckCircle, Sparkles, 
  LayoutDashboard, Brain, BarChart3, Palette, Plus
} from 'lucide-react';

const tutorialSteps = [
  {
    id: 1,
    title: 'Welcome to Daily Task Manager! 🎉',
    description: 'Let\'s take a quick tour to get you started. This will only take a minute!',
    icon: <Sparkles className="w-12 h-12 text-cyan-400" />,
    target: null,
    position: 'center'
  },
  {
    id: 2,
    title: 'Your Dashboard',
    description: 'This is your command center! Here you\'ll see all your tasks, stats, and AI insights.',
    icon: <LayoutDashboard className="w-8 h-8 text-cyan-400" />,
    target: 'dashboard',
    position: 'center',
    highlight: '.stats-cards'
  },
  {
    id: 3,
    title: 'Create Your First Task',
    description: 'Click the "New Task" button to create tasks. Our AI will help suggest priority and category!',
    icon: <Plus className="w-8 h-8 text-cyan-400" />,
    target: 'new-task-button',
    position: 'bottom',
    highlight: '[data-tutorial="new-task-btn"]'
  },
  {
    id: 4,
    title: 'AI-Powered Insights',
    description: 'Click "AI Insights" to see your productivity score, smart recommendations, and tasks at risk!',
    icon: <Brain className="w-8 h-8 text-cyan-400" />,
    target: 'ai-insights',
    position: 'bottom',
    highlight: '[data-tutorial="ai-insights-btn"]'
  },
  {
    id: 5,
    title: 'Analytics & Reports',
    description: 'Track your productivity with detailed analytics, view trends, and export your data.',
    icon: <BarChart3 className="w-8 h-8 text-cyan-400" />,
    target: 'analytics',
    position: 'bottom',
    highlight: '[data-tutorial="analytics-btn"]'
  },
  {
    id: 6,
    title: 'Choose Your Theme',
    description: 'Click the theme switcher to try our 3 amazing themes: Dark, Glass, and Neon!',
    icon: <Palette className="w-8 h-8 text-cyan-400" />,
    target: 'theme-switcher',
    position: 'bottom',
    highlight: '[data-tutorial="theme-switcher"]'
  },
  {
    id: 7,
    title: 'You\'re All Set! 🚀',
    description: 'You now know the basics! Start creating tasks and let AI help you stay productive.',
    icon: <CheckCircle className="w-12 h-12 text-green-400" />,
    target: null,
    position: 'center'
  }
];

function TutorialOverlay({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const current = tutorialSteps[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === tutorialSteps.length - 1;

  useEffect(() => {
    // Highlight the target element
    if (current?.highlight) {
      const element = document.querySelector(current.highlight);
      if (element) {
        element.classList.add('tutorial-highlight');
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    return () => {
      // Remove highlight on cleanup
      if (current?.highlight) {
        const element = document.querySelector(current.highlight);
        if (element) {
          element.classList.remove('tutorial-highlight');
        }
      }
    };
  }, [currentStep, current]);

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirst) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    setIsVisible(false);
    setTimeout(() => {
      onComplete();
    }, 300);
  };

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(() => {
      onComplete();
    }, 300);
  };

  const getTooltipPosition = () => {
    if (current.position === 'center' || !current.highlight) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      };
    }

    const element = document.querySelector(current.highlight);
    if (!element) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };

    const rect = element.getBoundingClientRect();
    
    switch (current.position) {
      case 'bottom':
        return {
          top: `${rect.bottom + 20}px`,
          left: `${rect.left + rect.width / 2}px`,
          transform: 'translateX(-50%)'
        };
      case 'top':
        return {
          top: `${rect.top - 20}px`,
          left: `${rect.left + rect.width / 2}px`,
          transform: 'translate(-50%, -100%)'
        };
      case 'left':
        return {
          top: `${rect.top + rect.height / 2}px`,
          left: `${rect.left - 20}px`,
          transform: 'translate(-100%, -50%)'
        };
      case 'right':
        return {
          top: `${rect.top + rect.height / 2}px`,
          left: `${rect.right + 20}px`,
          transform: 'translateY(-50%)'
        };
      default:
        return {
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)'
        };
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Overlay Background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
            onClick={handleSkip}
          />

          {/* Tutorial Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            style={getTooltipPosition()}
            className="fixed z-[9999] w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-cyan-400/30 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 p-6 border-b border-white/10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {current.icon}
                      <span className="text-sm font-medium text-cyan-400">
                        Step {currentStep + 1} of {tutorialSteps.length}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {current.title}
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      {current.description}
                    </p>
                  </div>
                  <button
                    onClick={handleSkip}
                    className="text-gray-400 hover:text-white transition-colors ml-4"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={isFirst}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>

                <div className="flex gap-2">
                  {tutorialSteps.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentStep
                          ? 'bg-cyan-400 w-6'
                          : index < currentStep
                          ? 'bg-cyan-400/50'
                          : 'bg-white/20'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 transition-all transform hover:scale-105"
                >
                  {isLast ? (
                    <>
                      Get Started
                      <CheckCircle className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Pointer Arrow (for non-center positions) */}
            {current.position !== 'center' && current.highlight && (
              <div
                className={`absolute w-0 h-0 border-8 ${
                  current.position === 'bottom'
                    ? 'border-t-0 border-l-transparent border-r-transparent border-b-slate-800 -top-2 left-1/2 -translate-x-1/2'
                    : current.position === 'top'
                    ? 'border-b-0 border-l-transparent border-r-transparent border-t-slate-800 -bottom-2 left-1/2 -translate-x-1/2'
                    : ''
                }`}
              />
            )}
          </motion.div>

          {/* Spotlight Effect on Highlighted Element */}
          {current.highlight && (
            <style>
              {`
                .tutorial-highlight {
                  position: relative;
                  z-index: 9999 !important;
                  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.5), 
                             0 0 0 8px rgba(34, 211, 238, 0.3),
                             0 0 40px rgba(34, 211, 238, 0.4) !important;
                  border-radius: 8px !important;
                  animation: pulse-highlight 2s ease-in-out infinite;
                }

                @keyframes pulse-highlight {
                  0%, 100% {
                    box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.5), 
                               0 0 0 8px rgba(34, 211, 238, 0.3),
                               0 0 40px rgba(34, 211, 238, 0.4);
                  }
                  50% {
                    box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.7), 
                               0 0 0 8px rgba(34, 211, 238, 0.5),
                               0 0 60px rgba(34, 211, 238, 0.6);
                  }
                }
              `}
            </style>
          )}
        </>
      )}
    </AnimatePresence>
  );
}

export default TutorialOverlay;

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', variant = 'danger' }) => {
  const variants = {
    danger: {
      bg: 'bg-red-500/10',
      icon: 'text-red-400',
      button: 'btn-danger'
    },
    warning: {
      bg: 'bg-yellow-400/10',
      icon: 'text-yellow-400',
      button: 'bg-yellow-400 hover:bg-yellow-500 text-slate-900'
    },
    info: {
      bg: 'bg-sky-400/10',
      icon: 'text-sky-400',
      button: 'bg-sky-400 hover:bg-sky-500 text-slate-900'
    }
  };

  const config = variants[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className={`${config.bg} p-6 border-b border-slate-700`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${config.bg}`}>
                      <AlertTriangle size={24} className={config.icon} />
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {title}
                    </h3>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1 hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-6">
                <p className="text-slate-400">
                  {message}
                </p>
              </div>

              {/* Footer */}
              <div className="p-6 bg-slate-900/50 flex items-center justify-end gap-3 border-t border-slate-700">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  {cancelText}
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${config.button}`}
                >
                  {confirmText}
                </motion.button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;

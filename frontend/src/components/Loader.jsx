import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const Loader = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center"
      >
        {/* Animated Logo/Icon */}
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear"
          }}
          className="relative"
        >
          <div className="w-20 h-20 rounded-full bg-sky-400 flex items-center justify-center shadow-2xl">
            <Loader2 size={40} className="text-slate-900" />
          </div>
          
          {/* Orbiting dots */}
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-sky-300 rounded-full"></div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-sky-300 rounded-full"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-sky-300 rounded-full"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-sky-300 rounded-full"></div>
          </motion.div>
        </motion.div>

        {/* Loading text with dots animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-6 flex items-center gap-2"
        >
          <p className="text-white font-medium text-lg">Loading</p>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                className="w-1.5 h-1.5 bg-sky-400 rounded-full"
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Loader;

import { motion } from 'framer-motion';

const SkeletonCard = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4"
  >
    {/* Header skeleton */}
    <div className="flex items-start justify-between">
      <div className="flex-1 space-y-2">
        <div className="h-5 bg-slate-700 rounded animate-pulse w-3/4"></div>
        <div className="h-3 bg-slate-700 rounded animate-pulse w-1/2"></div>
      </div>
      <div className="w-8 h-8 bg-slate-700 rounded-lg animate-pulse"></div>
    </div>

    {/* Description skeleton */}
    <div className="space-y-2">
      <div className="h-3 bg-slate-700 rounded animate-pulse w-full"></div>
      <div className="h-3 bg-slate-700 rounded animate-pulse w-5/6"></div>
    </div>

    {/* Badges skeleton */}
    <div className="flex gap-2">
      <div className="h-6 w-20 bg-slate-700 rounded-full animate-pulse"></div>
      <div className="h-6 w-24 bg-slate-700 rounded-full animate-pulse"></div>
    </div>

    {/* Footer skeleton */}
    <div className="flex items-center justify-between pt-3 border-t border-slate-700">
      <div className="h-4 w-32 bg-slate-700 rounded animate-pulse"></div>
      <div className="h-7 w-24 bg-slate-700 rounded-lg animate-pulse"></div>
    </div>
  </motion.div>
);

const SkeletonLoader = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
};

export default SkeletonLoader;

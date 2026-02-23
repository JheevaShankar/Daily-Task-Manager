import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import AnalyticsDashboard from '../components/AnalyticsDashboard';

const Analytics = () => {
  return (
    <div className="min-h-screen bg-slate-900">
      <Header title="Analytics Dashboard" />

      <div className="flex">
        <Sidebar activeView="analytics" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-white mb-2">
              📊 Analytics Dashboard
            </h1>
            <p className="text-slate-400">
              Track your productivity and task completion trends
            </p>
          </div>

          <AnalyticsDashboard />
        </main>
      </div>
    </div>
  );
};

export default Analytics;

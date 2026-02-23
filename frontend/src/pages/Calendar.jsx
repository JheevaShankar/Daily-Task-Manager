import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import CalendarView from '../components/CalendarView';

const Calendar = () => {
  return (
    <div className="min-h-screen bg-slate-900">
      <Header title="Calendar View" />

      <div className="flex">
        <Sidebar activeView="calendar" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-white mb-2">
              📅 Calendar View
            </h1>
            <p className="text-slate-400">
              Visualize your tasks on a calendar
            </p>
          </div>

          <CalendarView />
        </main>
      </div>
    </div>
  );
};

export default Calendar;

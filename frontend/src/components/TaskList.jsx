import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardCheck, Target, TrendingUp } from 'lucide-react';
import TaskCard from './TaskCard';
import { useTask } from '../context/TaskContext';

const TaskList = ({ tasks, onEdit }) => {
  const { reorderTasks } = useTask();

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    reorderTasks(items);
  };

  if (tasks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16 px-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="relative"
        >
          {/* Animated Background Circle */}
          <div className="absolute inset-0 bg-sky-400/5 rounded-full blur-2xl opacity-50 animate-pulse"></div>
          
          {/* Icon */}
          <div className="relative w-32 h-32 mx-auto mb-6 bg-slate-700 rounded-full flex items-center justify-center shadow-lg">
            <ClipboardCheck size={64} className="text-sky-400" strokeWidth={1.5} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center max-w-md"
        >
          <h3 className="text-2xl font-bold text-white mb-2">
            No Tasks Found
          </h3>
          <p className="text-slate-400 mb-6">
            Your task list is empty. Create your first task to get started on your productivity journey!
          </p>
          
          {/* Suggestions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
            {[
              { icon: ClipboardCheck, text: 'Create a task', color: 'bg-sky-400/10 text-sky-400' },
              { icon: Target, text: 'Set priorities', color: 'bg-purple-500/10 text-purple-400' },
              { icon: TrendingUp, text: 'Track progress', color: 'bg-green-500/10 text-green-400' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className={`p-3 rounded-lg ${item.color} text-sm font-medium flex items-center gap-2 justify-center`}
              >
                <item.icon size={20} />
                <span>{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="tasks">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          >
            <AnimatePresence mode="popLayout">
              {tasks.map((task, index) => (
                <Draggable key={task._id} draggableId={task._id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={{
                        ...provided.draggableProps.style,
                        opacity: snapshot.isDragging ? 0.9 : 1,
                        transform: snapshot.isDragging
                          ? `${provided.draggableProps.style?.transform} rotate(3deg) scale(1.02)`
                          : provided.draggableProps.style?.transform,
                        transition: snapshot.isDragging ? 'none' : 'transform 0.2s ease',
                      }}
                    >
                      <TaskCard task={task} onEdit={onEdit} index={index} />
                    </div>
                  )}
                </Draggable>
              ))}
            </AnimatePresence>
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default TaskList;

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskStatus } from '../../types';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

interface SortableTaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

const SortableTaskCard: React.FC<SortableTaskCardProps> = ({ task, onEdit, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onEdit={onEdit} onDelete={onDelete} isDragging={isDragging} />
    </div>
  );
};

interface TaskColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onAddTask: (status: TaskStatus) => void;
}

const TaskColumn: React.FC<TaskColumnProps> = ({ status, title, tasks, color, onEdit, onDelete, onAddTask }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col min-w-[280px] w-72 rounded-xl border transition-colors duration-200 ${
        isOver ? 'border-brand-500/50 bg-brand-600/5' : 'border-slate-700/50 bg-slate-800/30'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/30">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <span className="font-medium text-slate-200 text-sm">{title}</span>
          <span className="text-xs text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded-md font-mono">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className="p-1 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors"
          title={`Add task to ${title}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Tasks */}
      <div className="flex-1 p-3 space-y-2.5 min-h-[200px] overflow-y-auto max-h-[calc(100vh-280px)]">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <SortableTaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div
            onClick={() => onAddTask(status)}
            className="flex flex-col items-center justify-center py-8 text-slate-600 cursor-pointer hover:text-slate-500 transition-colors rounded-lg border-2 border-dashed border-slate-700/30 hover:border-slate-600/50"
          >
            <Plus className="w-5 h-5 mb-1" />
            <span className="text-xs">Add task</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskColumn;

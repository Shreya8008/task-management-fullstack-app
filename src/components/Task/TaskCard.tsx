import React from 'react';
import { Task } from '../../types';
import { Calendar, User, Trash2, Edit2, AlertCircle, Clock, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  isDragging?: boolean;
}

const priorityConfig = {
  LOW: { color: 'text-slate-400 bg-slate-400/10 border-slate-400/20', dot: 'bg-slate-400', label: 'Low' },
  MEDIUM: { color: 'text-blue-400 bg-blue-400/10 border-blue-400/20', dot: 'bg-blue-400', label: 'Medium' },
  HIGH: { color: 'text-amber-400 bg-amber-400/10 border-amber-400/20', dot: 'bg-amber-400', label: 'High' },
  CRITICAL: { color: 'text-red-400 bg-red-400/10 border-red-400/20', dot: 'bg-red-400', label: 'Critical' },
};

const statusIcon = {
  TODO: <Circle className="w-3.5 h-3.5 text-slate-500" />,
  IN_PROGRESS: <ArrowRight className="w-3.5 h-3.5 text-blue-400" />,
  IN_REVIEW: <Clock className="w-3.5 h-3.5 text-amber-400" />,
  COMPLETED: <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />,
  CANCELLED: <AlertCircle className="w-3.5 h-3.5 text-red-400" />,
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, isDragging }) => {
  const priority = priorityConfig[task.priority];
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && isPast(dueDate) && task.status !== 'COMPLETED' && task.status !== 'CANCELLED';
  const isDueToday = dueDate && isToday(dueDate);

  return (
    <div
      className={`card p-4 cursor-grab active:cursor-grabbing hover:border-slate-600/80 hover:shadow-card-hover transition-all duration-200 group ${
        isDragging ? 'opacity-50 rotate-2 shadow-modal' : ''
      } ${task.status === 'COMPLETED' ? 'opacity-60' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <span className="mt-0.5 shrink-0">{statusIcon[task.status]}</span>
          <h3 className={`text-sm font-medium text-slate-100 leading-snug line-clamp-2 ${task.status === 'COMPLETED' ? 'line-through text-slate-500' : ''}`}>
            {task.title}
          </h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
            className="p-1 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            className="p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed">{task.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Priority badge */}
        <span className={`badge border ${priority.color} text-xs`}>
          <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
          {priority.label}
        </span>

        <div className="flex items-center gap-2">
          {/* Due date */}
          {dueDate && (
            <span className={`flex items-center gap-1 text-xs ${
              isOverdue ? 'text-red-400' : isDueToday ? 'text-amber-400' : 'text-slate-500'
            }`}>
              <Calendar className="w-3 h-3" />
              {format(dueDate, 'MMM d')}
            </span>
          )}

          {/* Assignee */}
          {task.assignee && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <User className="w-3 h-3" />
              {task.assignee.name.split(' ')[0]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;

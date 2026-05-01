import React from 'react';
import { Task } from '../../types';
import { CheckCircle2, Clock, AlertTriangle, ListTodo } from 'lucide-react';
import { isPast } from 'date-fns';

interface StatsBarProps {
  tasks: Task[];
}

const StatsBar: React.FC<StatsBarProps> = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'COMPLETED').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const overdue = tasks.filter(t =>
    t.dueDate &&
    isPast(new Date(t.dueDate)) &&
    t.status !== 'COMPLETED' &&
    t.status !== 'CANCELLED'
  ).length;

  const stats = [
    { label: 'Total Tasks', value: total, icon: ListTodo, color: 'text-slate-400', bg: 'bg-slate-400/10' },
    { label: 'In Progress', value: inProgress, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Overdue', value: overdue, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(({ label, value, icon: Icon, color, bg }) => (
        <div key={label} className="card p-4 flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
            <Icon className={`w-4.5 h-4.5 ${color}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white font-display">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;

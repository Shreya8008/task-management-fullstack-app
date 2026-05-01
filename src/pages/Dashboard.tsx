import React, { useEffect, useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { Task, TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../types';
import Navbar from '../components/Layout/Navbar';
import TaskColumn from '../components/Task/TaskColumn';
import TaskCard from '../components/Task/TaskCard';
import TaskForm from '../components/Task/TaskForm';
import StatsBar from '../components/Task/StatsBar';
import ConfirmDelete from '../components/Task/ConfirmDelete';
import Toast from '../components/Toast';
import { Plus, Search, Filter, Loader2, Wifi, WifiOff } from 'lucide-react';
import { wsService } from '../services/websocket';

const COLUMNS: { status: TaskStatus; title: string; color: string }[] = [
  { status: 'TODO', title: 'To Do', color: 'bg-slate-400' },
  { status: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-400' },
  { status: 'IN_REVIEW', title: 'In Review', color: 'bg-amber-400' },
  { status: 'COMPLETED', title: 'Completed', color: 'bg-green-400' },
  { status: 'CANCELLED', title: 'Cancelled', color: 'bg-red-400' },
];

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask, updateTaskStatus } = useTasks();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('TODO');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // WebSocket connection status check
  useEffect(() => {
    const interval = setInterval(() => {
      setWsConnected(wsService.isConnected());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as number;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Check if dropped on a column (status)
    const columnStatuses = COLUMNS.map(c => c.status) as string[];
    if (columnStatuses.includes(over.id as string)) {
      const newStatus = over.id as TaskStatus;
      if (task.status !== newStatus) {
        try {
          await updateTaskStatus(taskId, newStatus);
          showToast(`Task moved to ${COLUMNS.find(c => c.status === newStatus)?.title}`);
        } catch {
          showToast('Failed to update task status', 'error');
        }
      }
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Allow dragging between columns
    const { over } = event;
    if (!over) return;
  };

  const handleCreateTask = async (data: CreateTaskRequest | UpdateTaskRequest) => {
    try {
      await createTask({ ...(data as CreateTaskRequest), status: defaultStatus });
      setFormOpen(false);
      showToast('Task created successfully!');
    } catch {
      showToast('Failed to create task', 'error');
    }
  };

  const handleUpdateTask = async (data: CreateTaskRequest | UpdateTaskRequest) => {
    if (!editingTask) return;
    try {
      await updateTask(editingTask.id, data as UpdateTaskRequest);
      setEditingTask(null);
      showToast('Task updated successfully!');
    } catch {
      showToast('Failed to update task', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await deleteTask(deleteId);
      setDeleteId(null);
      showToast('Task deleted.');
    } catch {
      showToast('Failed to delete task', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openAddTask = (status: TaskStatus) => {
    setDefaultStatus(status);
    setEditingTask(null);
    setFormOpen(true);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = !searchQuery ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = !filterPriority || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const getColumnTasks = (status: TaskStatus) =>
    filteredTasks.filter(t => t.status === status);

  return (
    <div className="min-h-screen bg-[#0d1424]">
      <Navbar />

      <main className="max-w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Here's an overview of your tasks today
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* WS status indicator */}
            <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
              wsConnected
                ? 'text-green-400 bg-green-400/10 border-green-400/20'
                : 'text-slate-500 bg-slate-700/30 border-slate-600/20'
            }`}>
              {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {wsConnected ? 'Live' : 'Offline'}
            </div>
            <button
              onClick={() => { setEditingTask(null); setDefaultStatus('TODO'); setFormOpen(true); }}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6">
          <StatsBar tasks={tasks} />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="input-field pl-8 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="input-field py-2 text-sm w-auto"
            >
              <option value="">All Priorities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <button
            onClick={() => fetchTasks()}
            className="btn-secondary py-2 text-sm"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Refresh'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Kanban Board */}
        {loading && tasks.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
          >
            <div className="flex gap-4 overflow-x-auto pb-4">
              {COLUMNS.map(col => (
                <TaskColumn
                  key={col.status}
                  status={col.status}
                  title={col.title}
                  color={col.color}
                  tasks={getColumnTasks(col.status)}
                  onEdit={(task) => { setEditingTask(task); setFormOpen(false); }}
                  onDelete={(id) => setDeleteId(id)}
                  onAddTask={openAddTask}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask && (
                <div className="rotate-2 opacity-90">
                  <TaskCard
                    task={activeTask}
                    onEdit={() => {}}
                    onDelete={() => {}}
                    isDragging
                  />
                </div>
              )}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      {/* Task Form Modal */}
      {(formOpen || editingTask) && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onClose={() => { setFormOpen(false); setEditingTask(null); }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteId !== null && (
        <ConfirmDelete
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleteLoading}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;

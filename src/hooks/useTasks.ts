import { useState, useCallback, useEffect } from 'react';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus } from '../types';
import { apiService } from '../services/api';
import { wsService } from '../services/websocket';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalElements, setTotalElements] = useState(0);

  const fetchTasks = useCallback(async (params?: {
    status?: string;
    priority?: string;
    page?: number;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getTasks({ ...params, size: 100 });
      setTasks(res.content);
      setTotalElements(res.totalElements);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data: CreateTaskRequest) => {
    setLoading(true);
    setError(null);
    try {
      const task = await apiService.createTask(data);
      setTasks(prev => [task, ...prev]);
      return task;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to create task');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (id: number, data: UpdateTaskRequest) => {
    setError(null);
    try {
      const updated = await apiService.updateTask(id, data);
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
      return updated;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update task');
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: number) => {
    setError(null);
    try {
      await apiService.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to delete task');
      throw err;
    }
  }, []);

  const updateTaskStatus = useCallback(async (id: number, status: TaskStatus) => {
    setError(null);
    try {
      const updated = await apiService.updateTaskStatus(id, status);
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
      return updated;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update status');
      throw err;
    }
  }, []);

  // WebSocket real-time updates
  useEffect(() => {
    const handler = (msg: any) => {
      if (msg.type === 'TASK_CREATED' && msg.payload) {
        setTasks(prev => {
          const exists = prev.find(t => t.id === msg.payload.id);
          if (exists) return prev;
          return [msg.payload, ...prev];
        });
      } else if (msg.type === 'TASK_UPDATED' && msg.payload) {
        setTasks(prev => prev.map(t => t.id === msg.payload.id ? msg.payload : t));
      } else if (msg.type === 'TASK_DELETED' && msg.payload) {
        setTasks(prev => prev.filter(t => t.id !== msg.payload.taskId));
      }
    };
    wsService.addHandler(handler);
    return () => wsService.removeHandler(handler);
  }, []);

  return { tasks, loading, error, totalElements, fetchTasks, createTask, updateTask, deleteTask, updateTaskStatus };
};
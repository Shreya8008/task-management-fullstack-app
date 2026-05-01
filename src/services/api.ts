import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Task, CreateTaskRequest, UpdateTaskRequest, PageResponse, AuthResponse, LoginRequest, RegisterRequest } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' },
    });

    this.axiosInstance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) throw new Error('No refresh token');
            const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
            localStorage.setItem('accessToken', res.data.accessToken);
            localStorage.setItem('refreshToken', res.data.refreshToken);
            originalRequest.headers.Authorization = `Bearer ${res.data.accessToken}`;
            return this.axiosInstance(originalRequest);
          } catch {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
            return Promise.reject(error);
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await this.axiosInstance.post('/auth/login', data);
    return res.data;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await this.axiosInstance.post('/auth/register', data);
    return res.data;
  }

  async logout(refreshToken: string): Promise<void> {
    await this.axiosInstance.post('/auth/logout', { refreshToken });
  }

  // Tasks
  async getTasks(params?: {
    status?: string;
    priority?: string;
    assigneeId?: number;
    page?: number;
    size?: number;
  }): Promise<PageResponse<Task>> {
    const res = await this.axiosInstance.get('/tasks', { params });
    return res.data;
  }

  async getTask(id: number): Promise<Task> {
    const res = await this.axiosInstance.get(`/tasks/${id}`);
    return res.data;
  }

  async createTask(data: CreateTaskRequest): Promise<Task> {
    const res = await this.axiosInstance.post('/tasks', data);
    return res.data;
  }

  async updateTask(id: number, data: UpdateTaskRequest): Promise<Task> {
    const res = await this.axiosInstance.put(`/tasks/${id}`, data);
    return res.data;
  }

  async deleteTask(id: number): Promise<void> {
    await this.axiosInstance.delete(`/tasks/${id}`);
  }

  async updateTaskStatus(id: number, status: string): Promise<Task> {
    const res = await this.axiosInstance.put(`/tasks/${id}/status`, { status });
    return res.data;
  }
}

export const apiService = new ApiService();
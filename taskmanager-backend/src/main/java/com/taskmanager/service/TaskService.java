package com.taskmanager.service;

import com.taskmanager.model.dto.*;
import com.taskmanager.model.entity.Task;
import com.taskmanager.model.entity.User;
import com.taskmanager.model.enums.TaskPriority;
import com.taskmanager.model.enums.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final WebSocketService webSocketService;

    @Transactional(readOnly = true)
    public Page<TaskDto> getTasks(String statusStr, String priorityStr, Long assigneeId,
                                   Pageable pageable, User currentUser) {
        TaskStatus status = statusStr != null ? TaskStatus.valueOf(statusStr.toUpperCase()) : null;
        TaskPriority priority = priorityStr != null ? TaskPriority.valueOf(priorityStr.toUpperCase()) : null;

        return taskRepository.findWithFilters(status, priority, assigneeId, pageable)
                .map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public TaskDto getTaskById(Long id) {
        Task task = findTaskById(id);
        return mapToDto(task);
    }

    @Transactional
    public TaskDto createTask(CreateTaskRequest request, User currentUser) {
        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : TaskStatus.TODO)
                .priority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM)
                .dueDate(request.getDueDate())
                .creator(currentUser)
                .build();

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignee(assignee);
        }

        task = taskRepository.save(task);
        TaskDto dto = mapToDto(task);

        webSocketService.sendTaskCreated(dto, currentUser.getEmail());
        log.info("Task created: {} by {}", task.getId(), currentUser.getEmail());

        return dto;
    }

    @Transactional
    public TaskDto updateTask(Long id, UpdateTaskRequest request, User currentUser) {
        Task task = findTaskById(id);

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignee(assignee);
        }

        task = taskRepository.save(task);
        TaskDto dto = mapToDto(task);

        webSocketService.sendTaskUpdated(dto, currentUser.getEmail());
        return dto;
    }

    @Transactional
    public void deleteTask(Long id, User currentUser) {
        Task task = findTaskById(id);
        taskRepository.delete(task);
        webSocketService.sendTaskDeleted(id, currentUser.getEmail());
        log.info("Task {} deleted by {}", id, currentUser.getEmail());
    }

    @Transactional
    public TaskDto updateTaskStatus(Long id, String status, User currentUser) {
        Task task = findTaskById(id);
        task.setStatus(TaskStatus.valueOf(status.toUpperCase()));
        task = taskRepository.save(task);
        TaskDto dto = mapToDto(task);
        webSocketService.sendTaskUpdated(dto, currentUser.getEmail());
        return dto;
    }

    private Task findTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }

    private TaskDto mapToDto(Task task) {
        UserDto creatorDto = toUserDto(task.getCreator());
        UserDto assigneeDto = task.getAssignee() != null ? toUserDto(task.getAssignee()) : null;

        return TaskDto.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .creator(creatorDto)
                .assignee(assigneeDto)
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }

    private UserDto toUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}

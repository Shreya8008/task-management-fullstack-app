package com.taskmanager.service;

import com.taskmanager.model.dto.TaskDto;
import com.taskmanager.model.dto.WebSocketMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendTaskCreated(TaskDto task, String sentBy) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type("TASK_CREATED")
                .payload(task)
                .sentBy(sentBy)
                .build();
        messagingTemplate.convertAndSend("/topic/tasks", message);
        log.debug("WebSocket: TASK_CREATED sent for task {}", task.getId());
    }

    public void sendTaskUpdated(TaskDto task, String sentBy) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type("TASK_UPDATED")
                .payload(task)
                .sentBy(sentBy)
                .build();
        messagingTemplate.convertAndSend("/topic/tasks", message);
        log.debug("WebSocket: TASK_UPDATED sent for task {}", task.getId());
    }

    public void sendTaskDeleted(Long taskId, String sentBy) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type("TASK_DELETED")
                .payload(Map.of("taskId", taskId))
                .sentBy(sentBy)
                .build();
        messagingTemplate.convertAndSend("/topic/tasks", message);
        log.debug("WebSocket: TASK_DELETED sent for task {}", taskId);
    }
}

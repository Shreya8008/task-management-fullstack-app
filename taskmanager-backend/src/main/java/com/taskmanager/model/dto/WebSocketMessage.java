package com.taskmanager.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebSocketMessage {
    private String type;        // TASK_CREATED, TASK_UPDATED, TASK_DELETED
    private Object payload;
    private String sentBy;
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}

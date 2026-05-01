package com.taskmanager.controller;

import com.taskmanager.model.dto.WebSocketMessage;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Tag(name = "WebSocket", description = "WebSocket message handlers")
public class WebSocketController {

    @MessageMapping("/task.ping")
    @SendTo("/topic/tasks")
    public WebSocketMessage ping(WebSocketMessage message) {
        return WebSocketMessage.builder()
                .type("PONG")
                .payload("Connection alive")
                .sentBy("server")
                .build();
    }
}

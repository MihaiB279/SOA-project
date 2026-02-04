package org.example.notificationservice.config;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableRabbit
public class RabbitMQConfig {

    @Bean
    public Queue bookingRemindersQueue() {
        // auto-declare queue with this name
        return new Queue("booking-reminders", true); // true = durable
    }
}

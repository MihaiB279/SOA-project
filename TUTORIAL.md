# Tutorial: Event-Driven Microservices with Kafka and RabbitMQ

This tutorial explains how to implement event-driven communication between microservices using Apache Kafka for event streaming and RabbitMQ for message queuing in a Spring Boot application.

---

## 1. Introduction

### What is Event-Driven Architecture?

Event-driven architecture (EDA) is a software design pattern where services communicate by producing and consuming events. Instead of direct HTTP calls between services, events are published to a message broker, allowing for:

- **Loose coupling** - Services don't need to know about each other
- **Scalability** - Multiple consumers can process events in parallel
- **Resilience** - Messages are persisted even if consumers are temporarily unavailable
- **Asynchronous processing** - Non-blocking operations improve responsiveness

### Kafka vs RabbitMQ: When to Use Each?

| Aspect | Apache Kafka | RabbitMQ |
|--------|--------------|----------|
| **Primary Use** | Event streaming, log aggregation | Task queues, request-reply patterns |
| **Message Retention** | Persists messages after consumption | Deletes messages after acknowledgment |
| **Ordering** | Guaranteed within partitions | FIFO within a single queue |
| **Throughput** | Very high (millions/sec) | Moderate (thousands/sec) |
| **Best For** | Event sourcing, analytics, audit logs | Work distribution, notifications |

In our system, we use **both**:
- **Kafka** for the `booking-created` event stream (audit trail, multiple consumers)
- **RabbitMQ** for `booking-reminders` queue (point-to-point task delivery)

---

## 2. System Architecture

```
┌─────────────────┐         ┌──────────────────────┐
│ Booking Service │────────▶│   Apache Kafka       │
│                 │  publish│   (booking-created)  │
└─────────────────┘         └──────────┬───────────┘
        │                              │ consume
        │                              ▼
        │                   ┌──────────────────────┐
        │                   │ Notification Service │
        │                   └──────────┬───────────┘
        │                              │
        │ publish                      │ trigger
        ▼                              ▼
┌─────────────────┐         ┌──────────────────────┐
│    RabbitMQ     │────────▶│    Email FaaS        │
│(booking-reminders)        │    (Python)          │
└─────────────────┘         └──────────────────────┘
```

---

## 3. Implementation Guide

### 3.1 Setting Up Kafka Producer (Booking Service)

First, configure the Kafka producer in `application.yml`:

```yaml
spring:
  kafka:
    bootstrap-servers: kafka:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
```

Create a Kafka producer component:

```java
@Component
public class BookingKafkaProducer {
    
    private final KafkaTemplate<String, String> kafkaTemplate;
    
    public BookingKafkaProducer(KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }
    
    public void sendBookingCreatedEvent(String bookingJson) {
        kafkaTemplate.send("booking-created", bookingJson);
        System.out.println("Kafka event sent: " + bookingJson);
    }
}
```

### 3.2 Setting Up Kafka Consumer (Notification Service)

Configure the consumer in `application.yml`:

```yaml
spring:
  kafka:
    bootstrap-servers: kafka:9092
    consumer:
      group-id: notification-group
      auto-offset-reset: earliest
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.apache.kafka.common.serialization.StringDeserializer
```

Create a configuration class to enable Kafka listener:

```java
@Configuration
@EnableKafka
public class KafkaConsumerConfig {
    
    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;
    
    @Value("${spring.kafka.consumer.group-id}")
    private String groupId;
    
    @Bean
    public ConsumerFactory<String, String> consumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, groupId);
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        return new DefaultKafkaConsumerFactory<>(props);
    }
    
    @Bean
    public KafkaListenerContainerFactory<ConcurrentMessageListenerContainer<String, String>> 
            kafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, String> factory = 
            new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory());
        return factory;
    }
}
```

Create the event listener:

```java
@Component
public class BookingEventListener {
    
    private final NotificationService notificationService;
    
    public BookingEventListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }
    
    @KafkaListener(topics = "booking-created", groupId = "notification-group")
    public void handleBookingCreated(String bookingJson) {
        System.out.println("Received Kafka event: " + bookingJson);
        notificationService.createNotificationFromEvent(bookingJson, 
            "Your booking has been confirmed!");
    }
}
```

### 3.3 Setting Up RabbitMQ Producer (Booking Service)

Configure RabbitMQ in `application.yml`:

```yaml
spring:
  rabbitmq:
    host: rabbitmq
    port: 5672
    username: guest
    password: guest
```

Create the RabbitMQ sender:

```java
@Component
public class BookingRabbitSender {
    
    private final AmqpTemplate amqpTemplate;
    
    public BookingRabbitSender(AmqpTemplate amqpTemplate) {
        this.amqpTemplate = amqpTemplate;
    }
    
    public void sendReminder(String bookingJson) {
        amqpTemplate.convertAndSend("booking-reminders", bookingJson);
        System.out.println("RabbitMQ message sent: " + bookingJson);
    }
}
```

### 3.4 Setting Up RabbitMQ Consumer (Notification Service)

Create the RabbitMQ configuration:

```java
@Configuration
@EnableRabbit
public class RabbitMQConfig {
    
    @Bean
    public Queue bookingRemindersQueue() {
        return new Queue("booking-reminders", true);
    }
}
```

Create the message listener:

```java
@Component
public class BookingReminderListener {
    
    private final NotificationService notificationService;
    
    public BookingReminderListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }
    
    @RabbitListener(queues = "booking-reminders")
    public void receiveReminder(String bookingJson) {
        System.out.println("Received RabbitMQ message: " + bookingJson);
        notificationService.createNotificationFromEvent(bookingJson, 
            "Reminder: Your booking is coming up!");
    }
}
```

---

## 4. Publishing Events on Booking Creation

Combine both producers in an event publisher:

```java
@Component
public class BookingEventPublisher {
    
    private final BookingKafkaProducer kafkaProducer;
    private final BookingRabbitSender rabbitSender;
    private final ObjectMapper objectMapper;
    
    public BookingEventPublisher(BookingKafkaProducer kafkaProducer,
                                  BookingRabbitSender rabbitSender,
                                  ObjectMapper objectMapper) {
        this.kafkaProducer = kafkaProducer;
        this.rabbitSender = rabbitSender;
        this.objectMapper = objectMapper;
    }
    
    public void publishBookingEvents(Booking booking) {
        try {
            String json = objectMapper.writeValueAsString(booking);
            
            // Send to Kafka for event streaming
            kafkaProducer.sendBookingCreatedEvent(json);
            
            // Send to RabbitMQ for reminder processing
            rabbitSender.sendReminder(json);
            
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize booking", e);
        }
    }
}
```

---

## 5. Docker Compose Configuration

```yaml
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"

  booking-service:
    build: ../booking-service
    depends_on:
      - kafka
      - rabbitmq
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      SPRING_RABBITMQ_HOST: rabbitmq

  notification-service:
    build: ../notification-service
    depends_on:
      - kafka
      - rabbitmq
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      SPRING_RABBITMQ_HOST: rabbitmq
```

---

## 6. Testing the Event Flow

### Start the Services

```bash
cd docker
docker-compose up --build
```

### Create a Booking

```bash
# Login first
TOKEN=$(curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}' | jq -r '.token')

# Create booking
curl -X POST http://localhost:8080/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Email: test@test.com" \
  -d '{"roomId":1,"startTime":"2026-02-10T10:00:00","endTime":"2026-02-10T12:00:00"}'
```

### Verify Events

Check the logs to see the event flow:

```bash
# Kafka event in notification-service logs
docker logs notification-service-1 | grep "Received Kafka event"

# RabbitMQ message in notification-service logs
docker logs notification-service-1 | grep "Received RabbitMQ message"
```

### Monitor RabbitMQ

Open http://localhost:15672 (guest/guest) to see:
- Queue `booking-reminders`
- Message rates and consumer status

---

## 7. Key Takeaways

1. **Use Kafka for event streams** - When you need event replay, multiple consumers, or audit logs
2. **Use RabbitMQ for task queues** - When you need guaranteed delivery to a single consumer
3. **Always enable listeners** - Use `@EnableKafka` and `@EnableRabbit` annotations
4. **Configure explicit beans** - Spring Boot auto-config may not work in all Docker environments
5. **Handle serialization carefully** - Use `ObjectMapper` for consistent JSON handling
6. **Test with logs** - Add logging at producer and consumer to trace the event flow

---

## 8. Common Issues and Solutions

### Kafka Consumer Not Receiving Messages

1. Ensure `@EnableKafka` is present
2. Check `group-id` configuration
3. Verify topic name matches exactly
4. Check Kafka container is healthy

### RabbitMQ Listener Not Working

1. Ensure `@EnableRabbit` is present
2. Verify queue is declared
3. Check RabbitMQ connection settings
4. Look for connection errors in logs

### Messages Lost Between Services

1. Ensure services start after message brokers (use `depends_on`)
2. Add health checks for message broker containers
3. Configure retry policies for producers

---

## References

- [Spring for Apache Kafka Documentation](https://docs.spring.io/spring-kafka/reference/)
- [Spring AMQP (RabbitMQ) Documentation](https://docs.spring.io/spring-amqp/reference/)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [RabbitMQ Tutorials](https://www.rabbitmq.com/tutorials)

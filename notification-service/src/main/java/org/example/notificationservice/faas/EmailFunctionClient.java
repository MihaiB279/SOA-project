package org.example.notificationservice.faas;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.Map;
import java.util.HashMap;

/**
 * Client for invoking the Email Notification FaaS function.
 * 
 * This demonstrates the FaaS pattern where a stateless function
 * is invoked to handle email sending, allowing for independent
 * scaling and deployment of the email functionality.
 */
@Component
public class EmailFunctionClient {

    private final RestTemplate restTemplate = new RestTemplate();

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${faas.email.url:http://localhost:8086}")
    private String emailFunctionUrl;

    /**
     * Invoke the FaaS function to send a booking confirmation email
     */
    public boolean sendBookingConfirmation(String userEmail, String roomName, 
                                           String startTime, String endTime, Long bookingId) {
        return invokeEmailFunction(userEmail, roomName, startTime, endTime, bookingId, "BOOKING_CREATED");
    }

    /**
     * Invoke the FaaS function to send a booking cancellation email
     */
    public boolean sendBookingCancellation(String userEmail, String roomName, Long bookingId) {
        return invokeEmailFunction(userEmail, roomName, null, null, bookingId, "BOOKING_CANCELLED");
    }

    /**
     * Invoke the FaaS function to send a booking reminder email
     */
    public boolean sendBookingReminder(String userEmail, String roomName, 
                                       String startTime, String endTime, Long bookingId) {
        return invokeEmailFunction(userEmail, roomName, startTime, endTime, bookingId, "BOOKING_REMINDER");
    }

    private boolean invokeEmailFunction(String userEmail, String roomName,
                                        String startTime, String endTime, 
                                        Long bookingId, String eventType) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("userEmail", userEmail);
            payload.put("roomName", roomName != null ? roomName : "Study Room");
            payload.put("startTime", startTime);
            payload.put("endTime", endTime);
            payload.put("bookingId", bookingId);
            payload.put("eventType", eventType);

            // Explicitly serialize to JSON string
            String jsonBody = objectMapper.writeValueAsString(payload);
            System.out.println("[FaaS] Sending payload: " + jsonBody);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> request = new HttpEntity<>(jsonBody, headers);

            String response = restTemplate.postForObject(
                emailFunctionUrl, 
                request, 
                String.class
            );

            System.out.println("[FaaS] Response: " + response);
            
            if (response != null && response.contains("true")) {
                System.out.println("[FaaS] Email function invoked successfully for: " + userEmail);
                return true;
            }
            
            System.err.println("[FaaS] Email function returned failure: " + response);
            return false;
            
        } catch (Exception e) {
            System.err.println("[FaaS] Failed to invoke email function: " + e.getMessage());
            return false;
        }
    }
}

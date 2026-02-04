package com.openfaas.function;

import com.openfaas.model.IHandler;
import com.openfaas.model.IResponse;
import com.openfaas.model.IRequest;
import com.openfaas.model.Response;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * FaaS Function: Check Room Availability
 * 
 * This serverless function checks if a study room is available
 * for a given time slot by querying the booking service.
 * 
 * Input JSON:
 * {
 *   "roomId": 1,
 *   "startTime": "2026-02-03T10:00:00",
 *   "endTime": "2026-02-03T12:00:00"
 * }
 * 
 * Output JSON:
 * {
 *   "available": true/false,
 *   "roomId": 1,
 *   "message": "Room is available" / "Room is booked during this time"
 * }
 */
public class Handler implements IHandler {

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final String bookingServiceUrl;

    public Handler() {
        this.bookingServiceUrl = System.getenv().getOrDefault(
            "BOOKING_SERVICE_URL", 
            "http://localhost:8082"
        );
    }

    @Override
    public IResponse Handle(IRequest req) {
        Response response = new Response();
        
        try {
            String body = req.getBody();
            JsonNode input = objectMapper.readTree(body);
            
            long roomId = input.get("roomId").asLong();
            String startTime = input.get("startTime").asText();
            String endTime = input.get("endTime").asText();
            
            // Check availability by querying booking service
            boolean isAvailable = checkAvailability(roomId, startTime, endTime);
            
            // Build response
            String result = String.format(
                "{\"available\": %b, \"roomId\": %d, \"message\": \"%s\"}",
                isAvailable,
                roomId,
                isAvailable ? "Room is available for booking" : "Room is already booked during this time"
            );
            
            response.setBody(result);
            response.setContentType("application/json");
            response.setStatusCode(200);
            
        } catch (Exception e) {
            response.setBody("{\"error\": \"" + e.getMessage() + "\"}");
            response.setContentType("application/json");
            response.setStatusCode(500);
        }
        
        return response;
    }

    private boolean checkAvailability(long roomId, String startTime, String endTime) throws Exception {
        // Call the booking service to get all bookings for this room
        String url = bookingServiceUrl + "/rooms/" + roomId + "/availability?start=" + startTime + "&end=" + endTime;
        
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(url))
            .GET()
            .build();
        
        try {
            HttpResponse<String> httpResponse = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            if (httpResponse.statusCode() == 200) {
                JsonNode availabilityResponse = objectMapper.readTree(httpResponse.body());
                return availabilityResponse.get("available").asBoolean();
            }
        } catch (Exception e) {
            // If booking service is unreachable, assume available (for demo purposes)
            System.err.println("Could not reach booking service: " + e.getMessage());
        }
        
        return true; // Default to available if service is down
    }
}

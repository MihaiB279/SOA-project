package org.example.apigateway.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Enumeration;

@RestController
public class GatewayController {

    private static final Logger log = LoggerFactory.getLogger(GatewayController.class);

    private final RestTemplate rest = new RestTemplate();

    @Value("${services.auth.url}")
    private String authServiceUrl;

    @Value("${services.booking.url}")
    private String bookingServiceUrl;

    @Value("${services.notification.url}")
    private String notificationServiceUrl;

    @RequestMapping("/auth/**")
    public ResponseEntity<String> forwardAuth(
            HttpServletRequest request,
            @RequestBody(required = false) String body) {
        return forward(request, body, authServiceUrl);
    }

    @RequestMapping("/bookings/**")
    public ResponseEntity<String> forwardBooking(
            HttpServletRequest request,
            @RequestBody(required = false) String body) {
        return forward(request, body, bookingServiceUrl);
    }

    @RequestMapping("/rooms/**")
    public ResponseEntity<String> forwardRooms(
            HttpServletRequest request,
            @RequestBody(required = false) String body) {
        return forward(request, body, bookingServiceUrl);
    }

    @RequestMapping("/notifications/**")
    public ResponseEntity<String> forwardNotifications(
            HttpServletRequest request,
            @RequestBody(required = false) String body) {
        return forward(request, body, notificationServiceUrl);
    }

    private ResponseEntity<String> forward(
            HttpServletRequest request,
            String body,
            String baseUrl) {

        HttpMethod method = HttpMethod.valueOf(request.getMethod());
        String targetUrl = baseUrl + request.getRequestURI();

        log.info("=== Gateway Forward ===");
        log.info("Method: {}", method);
        log.info("Target URL: {}", targetUrl);
        log.info("Body: {}", body);
        log.info("Body is null: {}", body == null);

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String name = headerNames.nextElement();
            if ("host".equalsIgnoreCase(name)) continue;
            if ("origin".equalsIgnoreCase(name)) continue;
            if ("content-length".equalsIgnoreCase(name)) continue;
            if ("transfer-encoding".equalsIgnoreCase(name)) continue;
            if ("connection".equalsIgnoreCase(name)) continue;

            headers.add(name, request.getHeader(name));
            log.info("Header: {} = {}", name, request.getHeader(name));
        }

        // Ensure Content-Type is set for POST/PUT requests
        if (body != null && headers.getContentType() == null) {
            headers.add(HttpHeaders.CONTENT_TYPE, "application/json");
        }

        log.info("Final Content-Type: {}", headers.getContentType());

        HttpEntity<String> entity = new HttpEntity<>(body, headers);
        try {
            ResponseEntity<String> response = rest.exchange(
                    targetUrl,
                    method,
                    entity,
                    String.class
            );
            log.info("Response status: {}", response.getStatusCode());
            
            // Build clean response without duplicate headers
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_JSON);
            
            return new ResponseEntity<>(response.getBody(), responseHeaders, response.getStatusCode());
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            // Forward the error response from the downstream service
            log.warn("Downstream service returned error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_JSON);
            return new ResponseEntity<>(e.getResponseBodyAsString(), responseHeaders, e.getStatusCode());
        } catch (Exception e) {
            log.error("Forward failed: {}", e.getMessage(), e);
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_JSON);
            return new ResponseEntity<>("{\"error\": \"Gateway error: " + e.getMessage() + "\"}", responseHeaders, HttpStatus.BAD_GATEWAY);
        }
    }
}

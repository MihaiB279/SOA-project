"""
FaaS Function: Send Email Notification

This serverless function sends email notifications when a booking is created.
It listens to a webhook from the notification service and sends emails.

This is a simple Python FaaS function that can be deployed with:
- OpenFaaS
- AWS Lambda
- Azure Functions
- Google Cloud Functions
"""

import json
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from http.server import HTTPServer, BaseHTTPRequestHandler

SMTP_HOST = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
SMTP_USER = os.environ.get('SMTP_USER', '')
SMTP_PASS = os.environ.get('SMTP_PASS', '')
FROM_EMAIL = os.environ.get('FROM_EMAIL', 'noreply@studyroom.com')


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Send email notification"""
    try:
        msg = MIMEMultipart()
        msg['From'] = FROM_EMAIL
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'html'))

        # For demo purposes, just log the email
        print(f"[EMAIL] To: {to_email}, Subject: {subject}")
        print(f"[EMAIL] Body: {body}")
        
        # Uncomment below to actually send emails
        # with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        #     server.starttls()
        #     server.login(SMTP_USER, SMTP_PASS)
        #     server.sendmail(FROM_EMAIL, to_email, msg.as_string())
        
        return True
    except Exception as e:
        print(f"[ERROR] Failed to send email: {e}")
        return False


def handle(event: dict) -> dict:
    """
    Main FaaS handler function
    
    Input:
    {
        "userEmail": "student@university.edu",
        "roomName": "Study Room A",
        "startTime": "2026-02-03T10:00:00",
        "endTime": "2026-02-03T12:00:00",
        "bookingId": 123,
        "eventType": "BOOKING_CREATED" | "BOOKING_CANCELLED" | "BOOKING_REMINDER"
    }
    
    Output:
    {
        "success": true/false,
        "message": "Email sent successfully"
    }
    """
    try:
        user_email = event.get('userEmail', '')
        room_name = event.get('roomName', 'Unknown Room')
        start_time = event.get('startTime', '')
        end_time = event.get('endTime', '')
        booking_id = event.get('bookingId', 0)
        event_type = event.get('eventType', 'BOOKING_CREATED')
        
        if not user_email:
            return {"success": False, "message": "No email provided"}
        
        # Generate email content based on event type
        if event_type == 'BOOKING_CREATED':
            subject = f"Booking Confirmed - {room_name}"
            body = f"""
            <h2>Booking Confirmation</h2>
            <p>Your study room booking has been confirmed!</p>
            <ul>
                <li><strong>Room:</strong> {room_name}</li>
                <li><strong>Start:</strong> {start_time}</li>
                <li><strong>End:</strong> {end_time}</li>
                <li><strong>Booking ID:</strong> {booking_id}</li>
            </ul>
            <p>Thank you for using Smart Study Room Booking System!</p>
            """
        elif event_type == 'BOOKING_CANCELLED':
            subject = f"Booking Cancelled - {room_name}"
            body = f"""
            <h2>Booking Cancellation</h2>
            <p>Your booking has been cancelled.</p>
            <ul>
                <li><strong>Room:</strong> {room_name}</li>
                <li><strong>Booking ID:</strong> {booking_id}</li>
            </ul>
            """
        elif event_type == 'BOOKING_REMINDER':
            subject = f"Reminder: Upcoming Booking - {room_name}"
            body = f"""
            <h2>Booking Reminder</h2>
            <p>Your study room booking is coming up soon!</p>
            <ul>
                <li><strong>Room:</strong> {room_name}</li>
                <li><strong>Start:</strong> {start_time}</li>
                <li><strong>End:</strong> {end_time}</li>
            </ul>
            """
        else:
            subject = f"Study Room Notification"
            body = f"<p>Notification for booking {booking_id}</p>"
        
        success = send_email(user_email, subject, body)
        
        return {
            "success": success,
            "message": "Email sent successfully" if success else "Failed to send email"
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }


class FaaSHandler(BaseHTTPRequestHandler):
    """HTTP handler for the FaaS function"""
    
    def do_POST(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            
            if content_length == 0:
                print("[DEBUG] Empty request body received")
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Empty request body"}).encode())
                return
            
            body = self.rfile.read(content_length).decode('utf-8')
            print(f"[DEBUG] Received body: {body[:200]}...")  # Log first 200 chars
            
            event = json.loads(body)
            result = handle(event)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(result).encode())
        except json.JSONDecodeError as e:
            print(f"[ERROR] JSON decode error: {e}")
            self.send_response(400)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"error": f"Invalid JSON: {str(e)}"}).encode())
        except Exception as e:
            print(f"[ERROR] Unexpected error: {e}")
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(e)}).encode())
    
    def do_GET(self):
        """Health check endpoint"""
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({"status": "healthy"}).encode())


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8086))
    server = HTTPServer(('0.0.0.0', port), FaaSHandler)
    print(f"FaaS Email Function running on port {port}")
    server.serve_forever()

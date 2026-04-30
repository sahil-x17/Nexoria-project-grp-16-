import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import settings

class EmailService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.email_user = settings.EMAIL_USER
        self.email_pass = settings.EMAIL_PASS
    
    async def send_otp_email(self, user_email: str, otp: str, purpose: str = "verification"):
        """Send OTP via email"""
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email_user
            msg['To'] = user_email
            msg['Subject'] = f"Your OTP for {purpose}"
            
            # Create email body
            body = f"""
            <html>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #2563eb;">Career Prediction System</h2>
                  <p>Hello,</p>
                  <p>Your OTP for {purpose} is:</p>
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0;">
                    <h1 style="margin: 0; font-size: 32px; letter-spacing: 5px;">{otp}</h1>
                  </div>
                  <p>This OTP will expire in 10 minutes.</p>
                  <p>If you didn't request this OTP, please ignore this email.</p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                  <p style="color: #666; font-size: 12px;">Best regards,<br>Career Prediction Team</p>
                </div>
              </body>
            </html>
            """
            
            msg.attach(MIMEText(body, 'html'))
            
            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_user, self.email_pass)
            text = msg.as_string()
            server.sendmail(self.email_user, user_email, text)
            server.quit()
            
            return True
            
        except Exception as e:
            print(f"Email sending failed: {e}")
            return False
    
    async def send_prediction_email(self, user_email: str, user_name: str, prediction_data: dict):
        """Send career prediction results via email"""
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email_user
            msg['To'] = user_email
            msg['Subject'] = "Your Career Prediction Results"
            
            # Create email body
            body = f"""
            Dear {user_name},
            
            Thank you for using our Career Prediction System! Here are your results:
            
            Career Success Prediction: {prediction_data.get('chosen_field_success', 0):.1f}%
            
            Stream Performance:
            - Arts: {prediction_data.get('arts_success', 0):.1f}%
            - Commerce: {prediction_data.get('commerce_success', 0):.1f}%
            - Science: {prediction_data.get('science_success', 0):.1f}%
            
            Your Strengths:
            {chr(10).join(f"• {strength}" for strength in prediction_data.get('strengths', []))}
            
            Areas for Improvement:
            {chr(10).join(f"• {weakness}" for weakness in prediction_data.get('weaknesses', []))}
            
            Recommendations:
            {chr(10).join(f"• {rec}" for rec in prediction_data.get('recommendations', []))}
            
            Best regards,
            Career Prediction Team
            """
            
            msg.attach(MIMEText(body, 'plain'))
            
            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_user, self.email_pass)
            text = msg.as_string()
            server.sendmail(self.email_user, user_email, text)
            server.quit()
            
            return True
            
        except Exception as e:
            print(f"Email sending failed: {e}")
            return False


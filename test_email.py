import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Load .env file manually
def load_env():
    if os.path.exists('.env'):
        with open('.env', 'r') as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith('#'):
                    continue
                if '=' in line:
                    key, value = line.split('=', 1)
                    # Remove quotes if present
                    value = value.strip()
                    if (value.startswith('"') and value.endswith('"')) or (value.startswith("'") and value.endswith("'")):
                        value = value[1:-1]
                    os.environ[key.strip()] = value

load_env()

smtp_host = os.environ.get('SMTP_HOST')
smtp_port = int(os.environ.get('SMTP_PORT', 587))
smtp_user = os.environ.get('SMTP_USER')
smtp_pass = os.environ.get('SMTP_PASS')
smtp_from = os.environ.get('SMTP_FROM', smtp_user)

print(f"Testing SMTP connection to {smtp_host}:{smtp_port}")
print(f"User: {smtp_user}")

msg = MIMEMultipart()
msg['From'] = smtp_from
msg['To'] = smtp_user # Send to self
msg['Subject'] = "Test Email from Python Script"
msg.attach(MIMEText("This is a test email to verify credentials.", 'plain'))

try:
    if smtp_port == 465:
        server = smtplib.SMTP_SSL(smtp_host, smtp_port)
    else:
        server = smtplib.SMTP(smtp_host, smtp_port)
        server.set_debuglevel(1) # Enable debug output
        server.starttls()

    server.login(smtp_user, smtp_pass)
    text = msg.as_string()
    server.sendmail(smtp_from, smtp_user, text)
    server.quit()
    print("Email sent successfully!")
except Exception as e:
    print(f"Failed to send email: {e}")

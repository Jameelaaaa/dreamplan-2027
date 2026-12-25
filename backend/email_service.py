import os
import smtplib
import html

from email.message import EmailMessage
from email.utils import formataddr
from dotenv import load_dotenv

load_dotenv()


def send_otp_email(receiver_email: str, otp: str):

    # =========================
    # SMTP SETTINGS
    # =========================

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_APP_PASSWORD")
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if not smtp_email or not smtp_password:
        raise ValueError(
            "Gmail SMTP settings are missing from .env"
        )

    # Safely escape values used in HTML
    safe_otp = html.escape(str(otp))

    # =========================
    # EMAIL MESSAGE
    # =========================

    message = EmailMessage()

    message["Subject"] = "Let's get you back to your dreams ✿"
    message["From"] = formataddr(("The DreamPlan", smtp_email))
    message["To"] = receiver_email

    # =========================
    # PLAIN TEXT EMAIL
    # =========================

    message.set_content(
        f"""
Hello!

Your DreamPlan password reset OTP is: {otp}

This OTP is valid for 5 minutes.

If you did not request a password reset, please ignore this email.

With love,
DreamPlan 
"""
    )

    # =========================
    # HTML EMAIL
    # =========================

    message.add_alternative(
        f"""
        <html>
        <body style="
            margin: 0;
            padding: 35px 15px;
            background-color: #f8f3fc;
            font-family: Arial, sans-serif;
        ">

            <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
                Open this email to continue your password reset ♡
                {"&#847;&zwnj;&nbsp;" * 120}
            </div>

            <div style="
                max-width: 480px;
                margin: auto;
                background-color: #ffffff;
                border-radius: 20px;
                overflow: hidden;
                border: 1px solid #eadcf5;
            ">

                <div style="
                    background-color: #eee3f7;
                    padding: 30px 20px;
                    text-align: center;
                ">
                    <div style="font-size: 32px;">✿ ♡ ✿</div>

                    <h1 style="
                        color: #76528f;
                        font-size: 27px;
                        margin: 12px 0 5px;
                    ">
                        DreamPlan
                    </h1>

                    <p style="
                        color: #9278a8;
                        font-size: 13px;
                        margin: 0;
                    ">
                        Make every day a little more beautiful
                    </p>
                </div>

                <div style="
                    padding: 30px 25px;
                    text-align: center;
                ">

                    <div style="font-size: 28px;">♡</div>

                    <h2 style="
                        color: #76528f;
                        font-size: 22px;
                    ">
                        Password Reset
                    </h2>

                    <p style="
                        color: #74677d;
                        font-size: 14px;
                        line-height: 1.7;
                    ">
                        Hello! We received a request to reset your
                        DreamPlan password.
                        Use the OTP below to continue.
                    </p>

                    <div style="
                        background-color: #f3eafb;
                        border: 1px dashed #b99bd1;
                        border-radius: 15px;
                        padding: 22px 10px;
                        margin: 25px 0;
                    ">
                        <p style="
                            color: #9278a8;
                            font-size: 12px;
                            margin: 0 0 10px;
                            letter-spacing: 2px;
                        ">
                            YOUR VERIFICATION CODE
                        </p>

                        <h1 style="
                            color: #76528f;
                            font-size: 34px;
                            letter-spacing: 9px;
                            margin: 0;
                        ">
                            {safe_otp}
                        </h1>
                    </div>

                    <p style="
                        color: #76528f;
                        font-size: 13px;
                        font-weight: bold;
                    ">
                        This OTP is valid for 5 minutes.
                    </p>

                    <p style="
                        color: #91859a;
                        font-size: 12px;
                        line-height: 1.6;
                    ">
                        If you did not request a password reset,
                        please ignore this email.
                    </p>

                </div>

                <div style="
                    background-color: #eee3f7;
                    padding: 20px;
                    text-align: center;
                ">
                    <p style="
                        color: #76528f;
                        font-size: 14px;
                        margin: 0 0 7px;
                    ">
                        Made with love ♡
                    </p>

                    <p style="
                        color: #9278a8;
                        font-size: 11px;
                        margin: 0;
                    ">
                        The DreamPlan 
                    </p>
                </div>

            </div>
        </body>
        </html>
        """,
        subtype="html"
    )

    # =========================
    # SEND EMAIL
    # =========================

    with smtplib.SMTP(
        smtp_host,
        smtp_port,
        timeout=20
    ) as server:

        server.starttls()

        server.login(
            smtp_email,
            smtp_password
        )

        server.send_message(message)
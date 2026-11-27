import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone, message } = body;

    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Forward to NestJS API database storage
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      await fetch(`${apiBaseUrl}/v1/contact-messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "solution",
          name,
          email: `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
          phone,
          message,
        }),
      });
    } catch (dbErr) {
      console.error("Failed to save solution request to NestJS database:", dbErr);
    }

    // SMTP configuration or Ethereal fallback
    let transporter;
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (smtpHost && smtpPort && smtpUser && smtpPass) {
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort, 10),
        secure: smtpPort === "465",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      console.log("Using production SMTP configuration.");
    } else {
      // Ethereal fallback for dev/testing
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log("Using Ethereal SMTP test account.");
    }

    const mailOptions = {
      from: `"Black Point Solutions Consultation" <no-reply@blackpointsec.com>`,
      to: "info@blackpointsec.com",
      subject: `New Design Your System Consultation Request from ${name}`,
      text: `
Name: ${name}
Phone: ${phone}
System Requirements:
${message}
      `,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded-lg: 12px;">
          <h2 style="color: #c2410c; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 20px;">Design Your System Request</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; width: 120px;">Name:</td>
              <td style="padding: 8px 0;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Phone:</td>
              <td style="padding: 8px 0;">${phone}</td>
            </tr>
          </table>
          <div style="background-color: #fff7ed; padding: 15px; border-radius: 8px; border: 1px solid #ffedd5; margin-top: 10px;">
            <strong style="color: #ea580c; display: block; margin-bottom: 8px;">Requested Specifications / Facility Details:</strong>
            <p style="white-space: pre-wrap; margin: 0; line-height: 1.5; font-size: 14px;">${message}</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    
    if (!smtpHost) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log("Consultation Request Email sent successfully!");
      console.log("Preview URL:", previewUrl);
      return NextResponse.json({ success: true, previewUrl });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in solutions route handler:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

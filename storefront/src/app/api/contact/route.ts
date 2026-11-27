import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      phone,
      email,
      message,
      type,
      category,
      companyName,
      productId,
      productName,
      quantity,
      subject,
    } = body;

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
          type: type || "contact",
          name,
          email: email || `${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "customer"}@example.com`,
          phone,
          subject: subject || category || "Customer Inquiry",
          message,
          category: category || "General Inquiry",
          companyName: companyName || undefined,
          productId: productId || undefined,
          productName: productName || undefined,
          quantity: quantity ? Number(quantity) : undefined,
        }),
      });
    } catch (dbErr) {
      console.error("Failed to save message to NestJS database:", dbErr);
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
    } else {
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
    }

    const mailOptions = {
      from: `"Black Point Storefront" <no-reply@blackpointsec.com>`,
      to: "info@blackpointsec.com",
      subject: `New ${type === "quote" ? "Quote Request" : category || "Contact"} from ${name}`,
      text: `
Name: ${name}
Company: ${companyName || "N/A"}
Category: ${category || "General Inquiry"}
Product: ${productName || "N/A"} ${quantity ? `(Qty: ${quantity})` : ""}
Phone: ${phone}
Email: ${email || "Not provided"}
Message:
${message}
      `,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #172033; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0284c7; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 20px;">
            ${type === "quote" ? "New Quote Request" : "New Customer Inquiry"}
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; width: 130px;">Name:</td>
              <td style="padding: 8px 0;">${name}</td>
            </tr>
            ${
              companyName
                ? `<tr><td style="padding: 8px 0; font-weight: bold;">Company:</td><td style="padding: 8px 0;">${companyName}</td></tr>`
                : ""
            }
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Category:</td>
              <td style="padding: 8px 0;">${category || "General Inquiry"}</td>
            </tr>
            ${
              productName
                ? `<tr><td style="padding: 8px 0; font-weight: bold;">Product:</td><td style="padding: 8px 0;">${productName} ${
                    quantity ? `(Qty: ${quantity})` : ""
                  }</td></tr>`
                : ""
            }
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Phone:</td>
              <td style="padding: 8px 0;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Email:</td>
              <td style="padding: 8px 0;">${email || "Not provided"}</td>
            </tr>
          </table>
          <div style="background-color: #f5f7fa; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-top: 10px;">
            <strong style="display: block; margin-bottom: 8px;">Message:</strong>
            <p style="white-space: pre-wrap; margin: 0; line-height: 1.5; font-size: 14px;">${message}</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    if (!smtpHost) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      return NextResponse.json({ success: true, previewUrl });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in contact route handler:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

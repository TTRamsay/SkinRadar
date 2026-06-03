// src/services/notify.ts
// Dispatch notifications to email (nodemailer) and Discord (webhook).

import nodemailer from "nodemailer";

export interface NotifyPayload {
  skinName: string;
  kind: string;      // drop | rise | arb | pct | float
  val: string;       // e.g. "$88.40"
  sub: string;       // subtitle
  text: string;      // body
}

// ---------- Email ----------

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail(payload: NotifyPayload): Promise<void> {
  const transporter = getTransporter();
  const to = process.env.NOTIFY_EMAIL;

  if (!transporter || !to) {
    console.warn("[notify] Email not configured — skipping");
    return;
  }

  const subject = `SkinTracker Alert: ${payload.skinName} — ${payload.val}`;
  const html = `
    <h2>SkinTracker Alert</h2>
    <p><strong>${payload.skinName}</strong></p>
    <p>${payload.sub}</p>
    <p>${payload.text}</p>
    <p style="color:#888;font-size:12px">
      Alert type: ${payload.kind} | Price: ${payload.val}
    </p>
  `;

  try {
    await transporter.sendMail({ from: `SkinTracker <${to}>`, to, subject, html });
    console.log(`[notify] Email sent for ${payload.skinName}`);
  } catch (err) {
    console.error("[notify] Email error:", (err as Error).message);
  }
}

// ---------- Discord ----------

export async function sendDiscord(payload: NotifyPayload): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn("[notify] DISCORD_WEBHOOK_URL not set — skipping");
    return;
  }

  const colorMap: Record<string, number> = {
    drop:  0x4ade80,  // green
    rise:  0xf87171,  // red
    arb:   0x60a5fa,  // blue
    pct:   0xfacc15,  // yellow
    float: 0xc084fc,  // purple
  };

  const body = {
    embeds: [
      {
        title: `🎯 SkinTracker Alert — ${payload.skinName}`,
        color: colorMap[payload.kind] ?? 0xffffff,
        fields: [
          { name: "Price",     value: payload.val, inline: true },
          { name: "Condition", value: payload.sub, inline: true },
          { name: "Detail",    value: payload.text },
        ],
        footer: { text: `Alert type: ${payload.kind}` },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const { default: axios } = await import("axios");
    await axios.post(webhookUrl, body, { timeout: 5_000 });
    console.log(`[notify] Discord sent for ${payload.skinName}`);
  } catch (err) {
    console.error("[notify] Discord error:", (err as Error).message);
  }
}

export async function dispatch(
  channels: string[],
  payload: NotifyPayload
): Promise<void> {
  const tasks: Promise<void>[] = [];
  if (channels.includes("email"))   tasks.push(sendEmail(payload));
  if (channels.includes("discord")) tasks.push(sendDiscord(payload));
  await Promise.all(tasks);
}

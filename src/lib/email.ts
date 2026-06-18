interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
}

async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[Email] No RESEND_API_KEY set. Email not sent:", payload.subject, "→", payload.to);
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Hero Quests Family <quests@heroquest.family>",
        to: Array.isArray(payload.to) ? payload.to : [payload.to],
        subject: payload.subject,
        html: payload.html,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("[Email] Failed to send:", err);
    return false;
  }
}

function baseTemplate(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { background: #07091a; color: #e2e8f0; font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .card { background: #0f172a; border: 1px solid rgba(124,58,237,0.3); border-radius: 16px; padding: 32px; }
    .logo { text-align: center; margin-bottom: 24px; }
    .logo h1 { font-size: 24px; color: #f59e0b; letter-spacing: 0.1em; margin: 0; }
    .logo p { color: #6b7280; font-size: 13px; margin: 4px 0 0; }
    .divider { border: none; border-top: 1px solid rgba(124,58,237,0.2); margin: 24px 0; }
    .mission-card { background: rgba(124,58,237,0.1); border: 1px solid rgba(124,58,237,0.3); border-radius: 12px; padding: 20px; margin: 20px 0; }
    .mission-title { font-size: 20px; font-weight: 700; color: #e2e8f0; margin: 0 0 8px; }
    .mission-meta { color: #9ca3af; font-size: 14px; margin: 4px 0; }
    .points-badge { display: inline-block; background: linear-gradient(135deg, #f59e0b, #d97706); color: #07091a; font-weight: 700; padding: 6px 16px; border-radius: 999px; font-size: 15px; }
    .cta-btn { display: inline-block; background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; font-weight: 700; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-size: 15px; margin-top: 20px; }
    .footer { text-align: center; color: #4b5563; font-size: 12px; margin-top: 32px; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="logo">
        <h1>⚔️ HERO QUESTS</h1>
        <p>Chaque mission est une aventure</p>
      </div>
      <hr class="divider" />
      ${content}
    </div>
    <div class="footer">Hero Quests Family — Transformez le quotidien en aventure</div>
  </div>
</body>
</html>`;
}

export async function sendNewMissionEmail(
  to: string[],
  mission: { title: string; emoji: string; reward_points: number; date?: string; description?: string },
  missionUrl: string
): Promise<boolean> {
  const html = baseTemplate(`
    <h2 style="color:#f59e0b;margin:0 0 8px;">⚡ Nouvelle quête disponible !</h2>
    <p style="color:#9ca3af;margin:0 0 20px;">Une nouvelle mission vient d'être publiée. Sera-t-elle pour toi ?</p>
    <div class="mission-card">
      <div class="mission-title">${mission.emoji} ${mission.title}</div>
      ${mission.description ? `<p class="mission-meta" style="margin-top:8px;">${mission.description}</p>` : ""}
      ${mission.date ? `<p class="mission-meta">📅 ${new Date(mission.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>` : ""}
      <div style="margin-top:12px;"><span class="points-badge">⭐ ${mission.reward_points} points</span></div>
    </div>
    <div style="text-align:center;">
      <a href="${missionUrl}" class="cta-btn">Accepter la mission →</a>
    </div>
  `);

  return sendEmail({ to, subject: `⚡ Nouvelle quête : ${mission.emoji} ${mission.title}`, html });
}

export async function sendMissionAcceptedEmail(
  to: string,
  adventurerName: string,
  mission: { title: string; emoji: string; reward_points: number; date?: string }
): Promise<boolean> {
  const html = baseTemplate(`
    <h2 style="color:#10b981;margin:0 0 8px;">🎉 Mission acceptée !</h2>
    <p style="color:#9ca3af;margin:0 0 20px;">Bravo <strong style="color:#e2e8f0;">${adventurerName}</strong> ! Tu as accepté cette mission.</p>
    <div class="mission-card">
      <div class="mission-title">${mission.emoji} ${mission.title}</div>
      ${mission.date ? `<p class="mission-meta">📅 ${new Date(mission.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>` : ""}
      <div style="margin-top:12px;"><span class="points-badge">⭐ ${mission.reward_points} points</span></div>
    </div>
    <p style="color:#6b7280;font-size:13px;margin-top:16px;">Accomplis cette mission pour remporter tes points et monter en niveau !</p>
  `);

  return sendEmail({ to, subject: `🎉 Mission acceptée : ${mission.emoji} ${mission.title}`, html });
}

export async function sendAdminNotificationEmail(
  adminEmail: string,
  adventurer: { firstname: string; lastname: string; email: string; phone?: string },
  mission: { title: string; emoji: string }
): Promise<boolean> {
  const html = baseTemplate(`
    <h2 style="color:#a855f7;margin:0 0 8px;">📬 Nouvelle demande de mission</h2>
    <p style="color:#9ca3af;margin:0 0 20px;">Un aventurier a accepté une mission.</p>
    <div class="mission-card">
      <div class="mission-title">${mission.emoji} ${mission.title}</div>
    </div>
    <div style="background:rgba(15,23,42,0.5);border-radius:8px;padding:16px;margin-top:16px;">
      <p style="color:#e2e8f0;font-weight:700;margin:0 0 8px;">Aventurier :</p>
      <p style="color:#9ca3af;margin:4px 0;">👤 ${adventurer.firstname} ${adventurer.lastname}</p>
      <p style="color:#9ca3af;margin:4px 0;">📧 <a href="mailto:${adventurer.email}" style="color:#7c3aed;">${adventurer.email}</a></p>
      ${adventurer.phone ? `<p style="color:#9ca3af;margin:4px 0;">📱 ${adventurer.phone}</p>` : ""}
    </div>
  `);

  return sendEmail({
    to: adminEmail,
    subject: `📬 ${adventurer.firstname} a accepté : ${mission.emoji} ${mission.title}`,
    html,
  });
}

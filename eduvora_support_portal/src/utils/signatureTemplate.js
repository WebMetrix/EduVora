export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isHtmlString(str = '') {
  return /<[a-z][\s\S]*>/i.test(String(str));
}

// Lightweight sanitizer for the in-app Live Preview
export function sanitizeSignatureHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

export function buildProHtmlSignature({
  displayName = 'EduVora Support Team',
  roleTitle = 'Customer Support Specialist',
  email = '',
  hours = 'Mon – Sat, 9:30 AM – 7:00 PM IST',
  website = 'https://eduvora.in',
  logoUrl = '/Eduvora.png',
} = {}) {
  const safeName = escapeHtml(displayName || 'EduVora Support Team');
  const safeRole = escapeHtml(roleTitle || 'Customer Support Team');
  const safeEmail = escapeHtml(email);
  const safeHours = escapeHtml(hours);
  const safeWebsite = escapeHtml(website);
  const safeLogo = escapeHtml(logoUrl);
  const cleanHost = escapeHtml(website.replace(/^https?:\/\//i, ''));

  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:#1e293b;max-width:520px;border-collapse:collapse;">
  <tr>
    <td colspan="2" style="padding-bottom:10px;font-size:13px;color:#475569;">Warm regards,</td>
  </tr>
  <tr>
    <td valign="middle" style="padding-right:14px;width:64px;">
      <a href="${safeWebsite}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">
        <img src="${safeLogo}" alt="EduVora" width="56" height="56" style="display:block;width:56px;height:56px;object-fit:contain;border:1px solid #eceaf6;border-radius:12px;padding:4px;background:#ffffff;" />
      </a>
    </td>
    <td valign="top" style="border-left:3px solid #5D1CF5;padding-left:14px;">
      <div style="font-size:15px;font-weight:700;color:#0f172a;line-height:1.3;">${safeName}</div>
      <div style="font-size:12px;font-weight:600;color:#5D1CF5;margin-top:2px;">${safeRole} &middot; EduVora Support</div>
      <div style="margin-top:8px;font-size:12px;color:#475569;line-height:1.6;">
        ${safeEmail ? `<div><strong>Email:</strong> <a href="mailto:${safeEmail}" style="color:#5D1CF5;text-decoration:none;">${safeEmail}</a></div>` : ''}
        <div><strong>Hours:</strong> ${safeHours}</div>
        <div><strong>Portal:</strong> <a href="${safeWebsite}" target="_blank" rel="noopener noreferrer" style="color:#5D1CF5;text-decoration:none;">${cleanHost}</a></div>
      </div>
    </td>
  </tr>
  <tr>
    <td colspan="2" style="padding-top:12px;">
      <div style="border-top:1px solid #eceaf6;padding-top:8px;font-size:11px;color:#94a3b8;">
        Need faster help? Reply directly to this email and your ticket will stay in the same thread.
      </div>
    </td>
  </tr>
</table>`;
}
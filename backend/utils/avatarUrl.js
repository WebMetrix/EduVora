/**
 * Builds an absolute URL for a stored profile picture path using APP_URL,
 * BACKEND_URL, or http://localhost:<PORT> when APP_URL is unset in .env.
 */
export function buildAvatarUrl(picturePath, fullName = 'User', { fallbackToUiAvatars = false } = {}) {
    if (!picturePath || !String(picturePath).trim()) {
        if (!fallbackToUiAvatars) return null;
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'User')}&background=eef2ff&color=4f46e5`;
    }

    const raw = String(picturePath).trim();
    if (/^https?:\/\//i.test(raw)) return raw;

    const baseUrl = String(
        process.env.APP_URL ||
            process.env.BACKEND_URL ||
            `http://localhost:${process.env.PORT || 3000}`
    ).replace(/\/+$/, '');

    const normalized = raw.replace(/\\/g, '/');
    const userDataIdx = normalized.toLowerCase().indexOf('userdata');
    if (userDataIdx !== -1) {
        const rel = normalized.substring(userDataIdx);
        return `${baseUrl}/${rel}`;
    }

    const cleanRel = normalized.replace(/^\/+/, '');
    return `${baseUrl}/avatars/${cleanRel}`;
}

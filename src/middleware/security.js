const CSP_DIRECTIVES = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "font-src 'self' data:",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'"
].join('; ');

function securityHeaders(req, res, next) {
    res.setHeader('Content-Security-Policy', CSP_DIRECTIVES);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
}

const NO_STORE_CACHE = 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0';

function noCacheHeaders(req, res, next) {
    res.setHeader('Cache-Control', NO_STORE_CACHE);
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
}

module.exports = { securityHeaders, noCacheHeaders, NO_STORE_CACHE };

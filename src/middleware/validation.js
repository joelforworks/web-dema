const sanitizeString = (str, maxLength = 200) => {
    if (typeof str !== 'string') return '';
    return str.replace(/<[^>]*>?/gm, '').substring(0, maxLength);
};

const validateTourData = (data) => {
    const required = ['date', 'city', 'venue'];
    for (const field of required) {
        if (!data[field] || typeof data[field] !== 'string' || data[field].trim() === '') {
            return `Field '${field}' is required and must be a non-empty string`;
        }
    }
    const maxLengths = { city: 100, venue: 200, date: 50 };
    for (const [field, maxLength] of Object.entries(maxLengths)) {
        if (data[field] && data[field].length > maxLength) {
            return `Field '${field}' must be less than ${maxLength} characters`;
        }
    }
    return null;
};

function hasReplacementCharsDeep(input) {
    if (input == null) return false;
    if (typeof input === 'string') return input.includes('\uFFFD');
    if (Array.isArray(input)) return input.some((item) => hasReplacementCharsDeep(item));
    if (typeof input === 'object') return Object.values(input).some((value) => hasReplacementCharsDeep(value));
    return false;
}

module.exports = { sanitizeString, validateTourData, hasReplacementCharsDeep };

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHECKSUM_ALGORITHMS = void 0;
exports.validateDeclarativeTaxId = validateDeclarativeTaxId;
exports.validateCountryTaxId = validateCountryTaxId;
exports.CHECKSUM_ALGORITHMS = Object.freeze([
    'none', 'mod11_dv_k', 'mod11_weights_5432765432', 'mod11_weights_41_3',
    'mod11_double_11', 'mod11_double_14', 'mod10_weights_2987634',
    'mod11_weights_43298765432', 'mod23_alpha', 'mod10_entity_alnum', 'alnum_date_yymmdd',
]);
const ALPHA_MOD23_TABLE = 'TRWAGMYFPDXBNJZSQVHLCKE';
const ENTITY_MOD10_LETTERS = 'JABCDEFGHI';
const digitsOnly = (val) => String(val || '').replace(/\D/g, '');
const alnumUpper = (val) => String(val || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
const weightedSum = (digits, weights) => weights.reduce((acc, w, i) => acc + Number(digits[i]) * w, 0);
function isValidYymmdd(str) {
    if (!/^\d{6}$/.test(str))
        return false;
    const mm = Number(str.slice(2, 4));
    const dd = Number(str.slice(4, 6));
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31)
        return false;
    return dd <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mm - 1];
}
function matchesPrefixes(cleanVal, rule) {
    const allowed = Array.isArray(rule.allowedPrefixes) ? rule.allowedPrefixes : null;
    if (allowed && allowed.length > 0 && !allowed.some((p) => cleanVal.startsWith(String(p).toUpperCase())))
        return false;
    const disallowed = Array.isArray(rule.disallowedPrefixes) ? rule.disallowedPrefixes : null;
    if (disallowed && disallowed.length > 0 && disallowed.some((p) => cleanVal.startsWith(String(p).toUpperCase())))
        return false;
    return true;
}
function hasZeroGroupSlice(digits, groups) {
    let offset = 0;
    for (const size of groups) {
        const slice = digits.slice(offset, offset + size);
        if (slice.length === size && /^0+$/.test(slice))
            return true;
        offset += size;
    }
    return false;
}
/**
 * Valida un documento fiscal/personal usando únicamente la regla declarativa de `country_rules`
 * y el catálogo matemático puro `checksumAlgorithm` (cero códigos ISO ni países fijos).
 */
function validateDeclarativeTaxId(value, scopeRule) {
    const raw = typeof value === 'string' ? value.trim().toUpperCase() : '';
    if (!raw || !scopeRule)
        return false;
    const algo = (scopeRule.checksumAlgorithm || 'none');
    const fmt = scopeRule.formatType || 'alphanumeric_hyphen';
    const minLen = Math.max(4, Math.min(20, Number(scopeRule.minLength || 4)));
    const maxLen = Math.max(minLen, Math.min(24, Number(scopeRule.maxLength || 24)));
    const d = digitsOnly(raw);
    const a = alnumUpper(raw);
    if (algo === 'mod11_dv_k') {
        if (/[^0-9K.\-\s]/.test(raw))
            return false;
        const c = raw.replace(/[^0-9K]/g, '');
        if (c.length < 2 || c.length > 9)
            return false;
        const body = c.slice(0, -1);
        if (!/^\d+$/.test(body) || Number(body) === 0)
            return false;
        let sum = 0;
        let mul = 2;
        for (let i = body.length - 1; i >= 0; i--) {
            sum += Number(body[i]) * mul;
            mul = mul === 7 ? 2 : mul + 1;
        }
        const mod = 11 - (sum % 11);
        const dv = mod === 11 ? '0' : (mod === 10 ? 'K' : String(mod));
        return c.slice(-1) === dv;
    }
    if (algo === 'mod11_weights_5432765432') {
        if (/[^0-9.\-\s]/.test(raw))
            return false;
        const shortMax = Number.isInteger(scopeRule.allowShortDigitsUpTo) ? Number(scopeRule.allowShortDigitsUpTo) : 0;
        if (shortMax > 0 && d.length >= minLen && d.length <= shortMax)
            return Number(d) > 0;
        if (d.length !== 11 || !matchesPrefixes(d, scopeRule))
            return false;
        const sum = weightedSum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]);
        const rem1 = scopeRule.rem1Digit !== undefined ? scopeRule.rem1Digit : (fmt === 'alphanumeric_hyphen' ? 9 : 0);
        if (rem1 === 0) {
            const diff = 11 - (sum % 11);
            return (diff === 10 ? 0 : (diff === 11 ? 1 : diff)) === Number(d[10]);
        }
        const rem = sum % 11;
        return (rem === 0 ? 0 : (rem === 1 ? rem1 : 11 - rem)) === Number(d[10]);
    }
    if (algo === 'mod11_weights_41_3') {
        if (/[^0-9.\-\s]/.test(raw) || d.length !== 10 || !matchesPrefixes(d, scopeRule))
            return false;
        const rem = weightedSum(d, [41, 37, 29, 23, 19, 17, 13, 7, 3]) % 11;
        return (rem <= 1 ? rem : 11 - rem) === Number(d[9]);
    }
    if (algo === 'mod11_double_11') {
        if (/[^0-9.\-\s]/.test(raw) || d.length !== 11 || /^(\d)\1{10}$/.test(d) || !matchesPrefixes(d, scopeRule))
            return false;
        const r1 = (weightedSum(d, [10, 9, 8, 7, 6, 5, 4, 3, 2]) * 10) % 11;
        const r2 = (weightedSum(d, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) * 10) % 11;
        return (r1 === 10 ? 0 : r1) === Number(d[9]) && (r2 === 10 ? 0 : r2) === Number(d[10]);
    }
    if (algo === 'mod11_double_14') {
        if (/[^0-9.\-\s/]/.test(raw) || d.length !== 14 || /^(\d)\1{13}$/.test(d) || !matchesPrefixes(d, scopeRule))
            return false;
        const s1 = weightedSum(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
        const s2 = weightedSum(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
        return (s1 % 11 < 2 ? 0 : 11 - (s1 % 11)) === Number(d[12]) && (s2 % 11 < 2 ? 0 : 11 - (s2 % 11)) === Number(d[13]);
    }
    if (algo === 'mod10_weights_2987634') {
        if (/[^0-9.\-\s]/.test(raw) || d.length < 7 || d.length > 8 || Number(d) === 0 || !matchesPrefixes(d, scopeRule))
            return false;
        const p = d.padStart(8, '0');
        return ((10 - (weightedSum(p, [2, 9, 8, 7, 6, 3, 4]) % 10)) % 10) === Number(p[7]);
    }
    if (algo === 'mod11_weights_43298765432') {
        const dept = Number(d.slice(0, 2));
        if (/[^0-9.\-\s]/.test(raw) || d.length !== 12 || dept < 1 || dept > 21 || d.slice(2, 8) === '000000' || d.slice(8, 10) !== '00' || !matchesPrefixes(d, scopeRule))
            return false;
        const rem = weightedSum(d, [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) % 11;
        return rem !== 1 && (rem === 0 ? 0 : 11 - rem) === Number(d[11]);
    }
    if (algo === 'mod23_alpha') {
        if (!/^([0-9]{8}|[XYZ][0-9]{7})[A-Z]$/.test(a) || !matchesPrefixes(a, scopeRule))
            return false;
        const mapped = a.replace(/^X/, '0').replace(/^Y/, '1').replace(/^Z/, '2');
        return ALPHA_MOD23_TABLE[Number(mapped.slice(0, 8)) % 23] === mapped[8];
    }
    if (algo === 'mod10_entity_alnum') {
        if (!/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(a) || !matchesPrefixes(a, scopeRule))
            return false;
        let sum = 0;
        for (let i = 0; i < 7; i++) {
            const n = Number(a[i + 1]);
            sum += i % 2 === 1 ? n : Math.floor((n * 2) / 10) + ((n * 2) % 10);
        }
        const cd = (10 - (sum % 10)) % 10;
        const cl = ENTITY_MOD10_LETTERS[cd];
        if ('KPQRSNW'.includes(a[0]))
            return a[8] === cl;
        if ('ABEH'.includes(a[0]))
            return a[8] === String(cd);
        return a[8] === String(cd) || a[8] === cl;
    }
    if (algo === 'alnum_date_yymmdd') {
        const c = raw.replace(/[^A-Z0-9Ñ&]/g, '');
        if (!matchesPrefixes(c, scopeRule))
            return false;
        if (minLen === 12 && maxLen === 12)
            return /^[A-Z&Ñ]{3}\d{6}[A-Z0-9]{3}$/.test(c) && isValidYymmdd(c.slice(3, 9));
        if (/^[A-Z&Ñ]{4}\d{6}[A-Z0-9]{3}$/.test(c))
            return isValidYymmdd(c.slice(4, 10));
        return maxLen >= 18 && /^[A-Z]{4}\d{6}[HMX][A-Z]{5}[A-Z0-9]\d$/.test(c) && isValidYymmdd(c.slice(4, 10));
    }
    if (Array.isArray(scopeRule.hyphenGroups) && scopeRule.hyphenGroups.length > 0) {
        const expectedLen = scopeRule.hyphenGroups.reduce((x, y) => x + y, 0);
        return !/[^0-9.\-\s]/.test(raw) && d.length === expectedLen && /[1-9]/.test(d) && !hasZeroGroupSlice(d, scopeRule.hyphenGroups) && matchesPrefixes(d, scopeRule);
    }
    if (fmt === 'digits') {
        return !/[^0-9.\s-]/.test(raw) && d.length >= minLen && d.length <= maxLen && /[1-9]/.test(d) && matchesPrefixes(d, scopeRule);
    }
    const rawRe = fmt === 'alphanumeric' ? /[^A-Z0-9.\s]/ : /[^A-Z0-9.\-\s/]/;
    return !rawRe.test(raw) && a.length >= minLen && a.length <= maxLen && /[A-Z0-9]/.test(a) && !/^0+$/.test(a) && matchesPrefixes(a, scopeRule);
}
function validateCountryTaxId(value, countryRules) {
    if (!countryRules)
        return false;
    return Boolean((countryRules.personal && validateDeclarativeTaxId(value, countryRules.personal)) ||
        (countryRules.company && validateDeclarativeTaxId(value, countryRules.company)));
}

import type { ChecksumAlgorithm, CountryIdentityScopeRule, CountryRules } from './recipientTypes';
export declare const CHECKSUM_ALGORITHMS: readonly ChecksumAlgorithm[];
/**
 * Valida un documento fiscal/personal usando únicamente la regla declarativa de `country_rules`
 * y el catálogo matemático puro `checksumAlgorithm` (cero códigos ISO ni países fijos).
 */
export declare function validateDeclarativeTaxId(value: string, scopeRule: Partial<CountryIdentityScopeRule>): boolean;
export declare function validateCountryTaxId(value: string, countryRules?: Partial<CountryRules> | null): boolean;

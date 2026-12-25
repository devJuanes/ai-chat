/** Indicativos del mundo. Si varios países comparten uno, el primero es el que sale al escribirlo. */
const CODES = `CO57 MX52 AR54 CL56 PE51 VE58 EC593 BO591 PY595 UY598 BR55 CR506 PA507 GT502 SV503 HN504 NI505 CU53 US1 CA1 DO1 PR1 JM1 TT1 BS1 BB1 ES34 PT351 FR33 IT39 VA39 DE49 GB44 IE353
NL31 BE32 CH41 AT43 LU352 LI423 MC377 AD376 SM378 DK45 SE46 NO47 FI358 IS354 EE372 LV371 LT370 PL48 CZ420 SK421 HU36 RO40 BG359 GR30 CY357 MT356 HR385 SI386 RS381 BA387 ME382 MK389 AL355 XK383 MD373 UA380 BY375 RU7 KZ7 TR90 GE995 AM374 AZ994
HT509 BZ501 GY592 SR597 GF594 GP590 MQ596 CW599 AW297 FK500 GL299 FO298 GI350
MA212 DZ213 TN216 LY218 EG20 ZA27 NG234 GH233 KE254 TZ255 UG256 ET251 SN221 CI225 CM237 GQ240 GA241 CG242 CD243 AO244 MZ258 ZM260 ZW263 NA264 BW267 MG261 MU230 CV238 ST239 GW245 GM220 GN224 ML223 BF226 NE227 TG228 BJ229 LR231 SL232 TD235 CF236 SC248 SD249 SS211 RW250 BI257 SO252 DJ253 ER291 MW265 LS266 SZ268 KM269 MR222
IL972 PS970 JO962 LB961 SY963 IQ964 IR98 SA966 AE971 QA974 KW965 BH973 OM968 YE967 AF93 PK92 IN91 BD880 LK94 NP977 BT975 MV960 CN86 HK852 MO853 TW886 JP81 KR82 KP850 MN976 TH66 VN84 KH855 LA856 MM95 MY60 SG65 ID62 PH63 BN673 TL670 UZ998 TM993 KG996 TJ992
AU61 NZ64 FJ679 PG675 SB677 VU678 NC687 PF689 WS685 TO676 KI686 TV688 NR674 PW680 FM691 MH692 CK682`;

const names = new Intl.DisplayNames(['es'], { type: 'region' });
export const COUNTRIES = CODES.split(/\s+/).map((item) => ({ iso: item.slice(0, 2), dial: item.slice(2), name: names.of(item.slice(0, 2)) }));
export const countryOf = (iso) => COUNTRIES.find((item) => item.iso === iso);
export const countryByDial = (dial) => COUNTRIES.find((item) => item.dial === dial);

// Los países que comparten el 1 se reconocen por los tres dígitos que siguen.
const AREAS = { 809: 'DO', 829: 'DO', 849: 'DO', 787: 'PR', 939: 'PR', 876: 'JM', 658: 'JM', 868: 'TT', 242: 'BS', 246: 'BB' };

/** Separa '+573001234567' en país y número. */
export function splitPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  for (let size = 1; size < 4; size += 1) {
    const country = countryByDial(digits.slice(0, size));
    if (country) return { iso: (country.dial === '1' && AREAS[digits.slice(1, 4)]) || country.iso, number: digits.slice(size) };
  }
  return { iso: '', number: digits };
}
/** 3001234567 → 300 123 4567. Los que no son de diez dígitos se dejan como están. */
export const spaced = (number) => number.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
/** 573001234567 → +57 300 123 4567 */
export function prettyPhone(value) {
  const { iso, number } = splitPhone(value);
  return iso ? `+${countryOf(iso).dial} ${spaced(number)}` : `+${number}`;
}

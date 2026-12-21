// Finds words of danger before any AI is asked, in the three languages.
// It would rather answer "call 190" once too often than miss one.
const SIGNS = [
  // French
  /\b(mal|douleurs?|serre\w*|oppress\w*|brul\w*|pression) .{0,25}(poitrine|thorax|coeur)/,
  /(poitrine|thorax|coeur) .{0,20}\b(mal|douleur|serre)/,
  /\b(du mal|peine|difficultes?|difficile|arrive (pas|plus)|peux (pas|plus)) .{0,12}respir/,
  /etouff|suffoqu|evanoui|malaise|perdu connaissance|convulsi|paralys|suicid|me tuer|avc/,
  /\b(suis|est|sens|deviens?) (tres )?confus|saigne (beaucoup|enormement)/,
  /thoracique|essouffl|crise cardiaque|infarctus|arret cardiaque|manque d air|respir\w* (tres )?(mal\b|difficile|avec peine)/,
  // English
  /\b(pain|tight\w*|pressure|hurt\w*|aches?) .{0,20}chest|chest .{0,15}(pain|tight|hurt|ache|pressure)|heart (attack|pain|hurts)/,
  /\b(trouble|hard|difficult\w*|can ?(no)?t|cannot|short|struggl\w*) .{0,15}breath/,
  /\bchok(e|ing)|faint|pass(ed|ing) out|unconscious|seizure|\bstroke|kill myself|\b(am|is|feel\w*) confused|bleeding (a lot|heavily)/,
  /shortness of breath|catch my breath|breathing (is|feels|has become) (very )?(hard|difficult)|cardiac arrest|passed out/,
  // Arabic
  /(^|\s)(ب|و)?(الم|الام|وجع|ضغط|يوجع\S*|يولم\S*) .{0,15}(صدر|قلب)|(صدر|قلب)\S* .{0,12}(يوجع|يولم)/,
  /(صعوبه|ضيق|لا استطيع|لا اقدر|ما نجمش) .{0,12}تنفس|تنفس بصعوبه|ضيق نفس/,
  /اختناق|اختنق|اغماء|اغمي|فقد\S* الوعي|تشنج|انتحار|شلل|نزيف|جلطه|ذبحه|نوبه قلبيه|سكته/,
];

export function plain(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // accents and Arabic vowel marks
    .replace(/œ/g, "oe")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/['’]/g, " ");
}

export function isEmergency(text: string) {
  const clean = plain(text);
  return SIGNS.some((sign) => sign.test(clean));
}

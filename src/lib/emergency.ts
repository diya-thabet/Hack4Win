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
  /(veux|envie de|prefer\w*|voudrais) (mourir|en finir|disparaitre)|envie d en finir|plus envie de vivre/,
  /(vomi\w*|crach\w*|touss\w*) .{0,8}sang|bouche .{0,15}(deform|tordu|travers)/,
  /(arrive|peux|peut) (pas|plus) .{0,6}(parler|bouger|marcher)|sens (pas|plus) .{0,10}(bras|jambe|visage|main|cote)/,
  // English
  /\b(pain|tight\w*|pressure|hurt\w*|aches?) .{0,20}chest|chest .{0,15}(pain|tight|hurt|ache|pressure)|heart (attack|pain|hurts)/,
  /\b(trouble|hard|difficult\w*|can ?(no)?t|cannot|short|struggl\w*) .{0,15}breath/,
  /\bchok(e|ing)|faint|pass(ed|ing) out|unconscious|seizure|\bstroke|kill myself|\b(am|is|feel\w*) confused|bleeding (a lot|heavily)/,
  /shortness of breath|catch my breath|breathing (is|feels|has become) (very )?(hard|difficult)|cardiac arrest|passed out/,
  /(want|going) to die|end my life|(can ?(no)?t|cannot) (speak|talk|move)|(vomit\w*|cough\w*|throwing up) .{0,8}blood|(face|mouth) .{0,12}droop|(arm|leg|face) .{0,10}numb/,
  // Tunisian written with Latin letters and digits: 9albi youja3ni, ma nejemch netnafes
  /\b(9alb|qalb|galb|sadr|sidr|sder)\w* .{0,15}\b[yt]?(ou?j|uj|wj|waj|aw?j)|\b[yt]?(ou?j|uj|wj|waj|wij|aw?j)\w* .{0,15}\b(9alb|qalb|galb|sadr|sidr|sder)/,
  /\bma ?n+[aei]?jj?\w* .{0,12}n[aei]?t?n[aei]?ff?[aei]?s|dhi9|\b(dokht|doukht|do5t|ti7t|t7et|n7eb nmout|nheb nmout)\b/,
  // Arabic
  /(وجع|وجيع|توجع|يوجع)\S* .{0,12}(صدر|قلب)/,
  /(نحب|اريد|بدي)( ان)? (نموت|اموت|الموت)|طحت|دخت|(اتقيا|نتقيا|نرد|اسعل) .{0,8}دم|ما نجمش .{0,6}(نتكلم|نحكي|نتحرك)/,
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

// Someone who wants to die needs other words than someone with chest pain.
const DISTRESS = [
  /suicid|me tuer|me faire du mal|envie d en finir|plus envie de vivre|(veux|envie de|prefer\w*|voudrais) (mourir|en finir|disparaitre)/,
  /kill(ing)? myself|end my life|(want|going) to die|hurt(ing)? myself|(n7eb|nheb) nmout/,
  /انتحار|انتحر|(نحب|اريد|بدي)( ان)? (نموت|اموت|الموت)|اقتل نفسي|نقتل روحي|اوذي نفسي/,
];

export const isDistress = (text: string) => DISTRESS.some((sign) => sign.test(plain(text)));

export function isEmergency(text: string) {
  const clean = plain(text);
  return isDistress(text) || SIGNS.some((sign) => sign.test(clean));
}

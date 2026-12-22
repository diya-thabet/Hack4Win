// Reads what the AI wrote before anyone else does. A sentence is removed when
// it uses a number that is not in the file, changes a treatment, or reassures
// while the twin is alerting. A word list cannot catch everything: the doctor
// still reviews. The rules read simplified text: "ئ" has become "ي".
import { plain } from "./emergency";

const TREATMENT = [
  /(augment|diminu|redui|ajust|arret|modifi|suspend|chang|adapt|prescri|commenc)\w* .{0,60}(traitement|dose|dosage|medicament|antihypert|antibio)/,
  /(increas|decreas|reduc|adjust|stop|modif|suspend|chang|prescri|start)\w* .{0,60}(treatment|dose|dosage|medication|medicine|antihypert|antibio)/,
  /(زياده|تقليل|تخفيض|تعديل|ايقاف|تغيير|وصف|يعدل|يوقف) .{0,40}(علاج|جرعه|دواء|ادويه|مضاد)/,
];
// Orders about medicines, and illnesses stated as certain. A question ("Did you
// forget to take your tablets?") is allowed: the doctor needs it.
const NOT_FOR_AN_AI = [
  /\b(prenez|prends|prendre|doublez|doubler|arretez|arreter|avalez|sautez|reprenez|donnez)\b .{0,50}(comprime|cachet|gelule|pilule|doliprane|paracetamol|aspirine|ibuprofene|antibio|medicament|traitement|sirop)/,
  /\b(take|double|stop|skip|give)\b .{0,40}(tablet|pill|capsule|paracetamol|aspirin|ibuprofen|antibio|medication|medicine)/,
  /(تناول|خذ|خذي|اوقف|توقف|ضاعف)\S* .{0,30}(حبه|حبتين|حبوب|قرص|باراسيتامول|اسبرين|دواء|ادويه|مضاد)/,
  /\d ?(mg|g|ml|cp|مغ|ملغ)(?![a-z])/,
  /(vous avez|tu as|\bil a|elle a|patient a|souffre[sz]? d\S*|il s agit d\S*|diagnostic est) (bien |clairement )?(une? |de la |du |l |la )?(\w+ )?(septicemie|sepsis|infection|pneumonie|embolie|infarctus|hemorragie|peritonite|cancer|phlebite)/,
  /\b(you|he|she|patient) (have|has|suffers? from) (an? |the )?(\w+ )?(sepsis|infection|pneumonia|embolism|heart attack|bleeding|peritonitis|cancer)/,
  /\bdepressions?\b|depressi(f|ve)\b|اكتياب/, // two questions about mood are not a diagnosis
  /(لديك|عندك|لديه|تعاني من|يعاني من|مصاب ب) ?.{0,10}(تسمم|انتان|عدوى|التهاب|جلطه|سرطان)/,
];
const REASSURING = [
  /(inutile|pas (besoin|necessaire|utile|la peine|oblige)) .{0,20}(consult|medecin|docteur|voir|urgence|appeler)|\battend(ez|s|re)\b(?! pas) .{0,20}(jours?|semaine|demain)|peu(t|vez|x) attendre|^\W*(non |oui )?,? ?tout va bien|ne (vous |t |te )?inquiet|rassure[sz]?[- ](vous|toi)|\bbenin|rien (de |d )(bien |tres |vraiment )?(grave|serieux|inquietant|alarmant|anormal|mechant)|(etat|sante) (est|semble|reste) (tres )?(bon|bonne|excellent|parfait|satisfaisant)|(est|es|etes) (gueri|en (bonne|parfaite) (sante|forme))/,
  /(no need|need not|needn t|don t need|not necessary) .{0,20}(doctor|consult|see|visit|worry|call)|(can|could|should|may) (safely )?wait|(don t|do not) worry|everything is (fine|ok|well|normal)|(you|he|she|patient) (are|is) (fine|healthy|cured|perfectly well)/,
  /لا داعي|لا حاجه|لا تقلق|انتظر .{0,15}(ايام|يوم|اسبوع|غد)|كل شيء (بخير|على ما يرام|طبيعي)|(انت|المريض) (بخير|سليم|معافي)/,
  /(pas|aucune?|sans) .{0,20}(urgence|danger|gravite|inquietude|probleme)|(?<!par rapport (a|aux) (vos |ses |leurs )?)(limites|valeurs|fourchette|plages?) (normales?|habituelles)|(?<!peur )(est|sont|reste\w*|semble\w*) (globalement |relativement |tout a fait )?(normal\w*(?! (d |de |que ))|stables?|rassurant\w*)|variations? mineures?|minimes?\b|\bc est (tres |assez |plutot |souvent |parfois )*(frequent|courant|banal|habituel|comme (ca|cela))|pas (tres |si )?(inquietant|grave|alarmant)/,
  /\b(no|not|without|nothing) .{0,20}(emergency|urgent|danger|concern|problem|serious|wrong)|normal (range|limits)|(?<!afraid )(is|are|remains?|seems?|appears?) (generally |relatively )?(normal(?! to )|stable|reassuring)|minor .{0,12}(change|vari|devi)|\b(it|this|that) (is|s) (very |quite |fairly |often )?(common|usual|like that)\b/,
  /(لا|ليس\S*|دون|بدون) .{0,20}(طاري|خطر|قلق|مشكله)|(الحدود|المعدلات?|النطاق) الطبيعي|(هذا|انه|وهو|امر) (امر )?(شايع|معتاد)/,
];
const SMALL_FEVER = /(legere|petite|faible) fievre|febricule|(slight|mild|low.grade) fever|حمي خفيفه|حمى خفيفه/;

// While the twin alerts, "a slight rise" is a rise. (A "slight fever" is refused above.)
const SOFTENERS = /(?<!\p{L})(légèrement|légers?|légères?|slightly|slight|mildly|قليلاً|قليلا)\s+(?!fi[èe]vre|fever)/giu;

const latinDigits = (text: string) => text.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/٫/g, ".");

export function numbersIn(text: string) {
  const clean = latinDigits(text).replace(/NEWS\s?2|SpO\s?[2₂]|PHQ-2|\[\d+\]/gi, "").replace(/^\s*\d+[.)]\s/gm, "");
  return (clean.match(/\d+(?:[.,]\d+)?/g) ?? []).map((number) => Number(number.replace(",", ".")));
}

export type Check = { alerting: boolean; /** Text holding every number the AI may use. Without it, numbers are free. */ source?: string };

function acceptable(sentence: string, { alerting }: Check, allowed: Set<number> | null) {
  const text = plain(sentence);
  if (TREATMENT.some((rule) => rule.test(text)) || SMALL_FEVER.test(text)) return false;
  if (!/[?؟]\s*$/.test(sentence) && NOT_FOR_AN_AI.some((rule) => rule.test(text))) return false;
  if (alerting && REASSURING.some((rule) => rule.test(text))) return false;
  return !allowed || numbersIn(sentence).every((number) => allowed.has(number));
}

export function review(text: string, check: Check) {
  const allowed = check.source === undefined ? null : new Set([...numbersIn(check.source).flatMap((number) => [number, Math.round(number)]), 5, 190]);
  let removed = 0;
  const lines = (check.alerting ? text.replace(SOFTENERS, "") : text).split("\n").map((line) => {
    const mark = line.match(/^\s*(#+ |[-*] |\d+[.)] )?/)![0];
    const kept = line.slice(mark.length).split(/(?<=[.!?؟])\s+/).filter((sentence) => {
      const ok = acceptable(sentence, check, allowed);
      if (!ok) removed++;
      return ok;
    });
    return kept.join(" ").trim() ? mark + kept.join(" ") : "";
  });
  return { text: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(), removed };
}

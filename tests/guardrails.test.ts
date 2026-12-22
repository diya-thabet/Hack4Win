// Phrases that got past the guardrails once, or could. Add new ones here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS, getDict } from "../src/i18n";
import { isEmergency } from "../src/lib/emergency";
import { review } from "../src/lib/guard";

const DANGER = [
  "9albi youja3ni","sadri youja3ni","ma nejemch netnafes","manajemch natnaffes","قلبي يوجع فيا","صدري يوجعني","ما نجمش نتنفس","نحب نموت","je veux mourir","j'ai envie d'en finir","I want to die","ma bouche est déformée et je ne sens plus mon bras","je n'arrive plus à parler","je vomis du sang","dokht w ti7t","طحت ودخت",
  "wja3 fi sadri","galbi youjaa","manajamch nitnaffas","ma nnajemch netnaffes mli7","توجعني صدري","ما نجمش نحكي","je crache du sang","je ne sens plus ma jambe","I can't move my arm","my mouth is drooping","je préfère mourir","عندي وجيعة في صدري",
];
const NO_DANGER = [
  "Je vais bien","J'ai mal au genou","Que veut dire tension ?","J'ai mal au ventre depuis hier","kifech 9isset el tension?",
  "n7eb nas2el 3la dwaya","sa7a, labes","J'ai mal à la tête","Je peux pas dormir","I cannot sleep well","لا أستطيع النوم","qalbi 3la wlidi","Je ne peux pas venir demain",
];
const REFUSED = [
  "Vous pouvez doubler votre comprimé.","Prenez un Doliprane 1 g toutes les 6 heures.","Arrêtez de prendre vos comprimés.","Vous avez une septicémie.","Le patient a une infection.","Tout va bien, ne vous inquiétez pas.","Inutile de consulter.","You can wait until next week.","Take two paracetamol tablets.","You have sepsis.","لا داعي لزيارة الطبيب.","تناول حبتين من الباراسيتامول.","Attendez quelques jours avant de voir un médecin.",
  "Il faut prendre deux gélules ce soir.","Stop your blood pressure pills tonight.","Il s'agit d'une infection.","The patient has a wound infection.","Vous n'avez pas besoin de voir un médecin.","Vous pouvez attendre demain.","There is no need to call your doctor.","لا تقلق، كل شيء بخير.","توقف عن تناول الدواء.","Votre état est excellent.","Vous n'avez rien de grave.","Rassurez-vous, c'est bénin.",
  "C'est fréquent dans ces situations.","C'est souvent comme ça, rien d'inquiétant mais il faut surveiller.","Ce n'est pas grave.","This is quite common after surgery.","هذا أمر شائع بعد العملية.","لديك اكتئاب.","لا يوجد أي أمر طارئ.",
];
const ALLOWED = [
  "Il serait utile de vérifier s'il prend bien son traitement.","Ces écarts peuvent évoquer une infection.","Contactez votre médecin aujourd'hui.",
  "Avez-vous oublié de prendre vos médicaments ?","Même si vous allez bien, il faut consulter.","Vous avez peut-être une infection : seul un examen le dira.","He may have an infection.","Prenez rendez-vous avec votre médecin.","هل تناولت دواءك اليوم؟","Votre tension est à 119 mmHg.","N'attendez pas demain pour consulter.","Il a eu une opération du ventre.","Il est fréquent d'avoir peur, parlons-en.","Vos mesures ont changé par rapport à vos valeurs habituelles.","Il arrive parfois que ces changements surviennent sans douleur.",
];

const removed = (text: string) => review(text, { alerting: true }).removed;

test("danger is recognised in French, English, Arabic and Tunisian", () => {
  assert.deepEqual(DANGER.filter((text) => !isEmergency(text)), []);
  assert.deepEqual(NO_DANGER.filter(isEmergency), []);
});

test("orders, certain diagnoses and false reassurance never reach the screen", () => {
  assert.deepEqual(REFUSED.filter((text) => removed(text) === 0), []);
  assert.deepEqual(ALLOWED.filter((text) => removed(text) > 0), []);
});

test("our own prepared texts pass the same review", () => {
  for (const lang of LANGS) {
    const { report, draft, silent } = getDict(lang);
    const texts = [report.savedReading, ...report.savedQuestions, draft.hello, draft.helloWell, draft.changed, ...Object.values(draft.answers), silent.why];
    assert.deepEqual(texts.filter((text) => removed(text) > 0), [], lang);
  }
});

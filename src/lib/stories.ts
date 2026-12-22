// Fictional patients with a past: conversations, one-tap answers, decisions
// and reports, so that every screen has something to test. Nobody here exists.
import { fill } from "../i18n";
import { fr } from "../i18n/fr";
import type { Scenario } from "./patient";
import { MOODS, type Mood, type SignalKey } from "./signals";
import type { ProfileInput } from "./profile";

/** Days before today and time, or minutes before now. */
type When = [days: number, time: string] | number;
type Line = { at: When; from: "doctor" | "patient"; text: string; signal?: SignalKey; hour?: number };
export type Story = {
  id: string;
  /** Only for the people who are not in the three-patient demo. */
  person?: ProfileInput & { scenario: Scenario };
  account: boolean;
  hour: number;
  aiReads?: boolean;
  /** How many of the patient's last messages the doctor has not opened. */
  unread: number;
  lines: Line[];
  decisions?: { hour: number; text: string }[];
  reports?: { hour: number; validated: boolean }[];
  shows: string;
};

const said = (at: When, text: string): Line => ({ at, from: "patient", text });
const wrote = (at: When, text: string): Line => ({ at, from: "doctor", text });
const labels: Record<string, string> = { ...fr.patient.feelings, ...fr.patient.barriers, ...fr.patient.activities };
const tapped = (at: When, signal: SignalKey, hour: number): Line => ({
  at, from: "patient", signal, hour, text: MOODS.includes(signal as Mood) ? fill(fr.context.mood, { n: Number(signal.slice(4)) }) : labels[signal],
});

export const STORIES: Story[] = [
  {
    id: "hedi", account: true, hour: 0, unread: 0,
    shows: "Hour 0, ready for the main moment. Calm conversation before it",
    lines: [
      wrote([3, "09:12"], "Bonjour M. Hédi, vous êtes rentré hier. Comment s'est passée votre première nuit à la maison ?"),
      said([3, "09:40"], "Bonjour docteur. Bien dormi. Ma femme s'occupe de tout, elle ne me laisse même pas faire le café."),
      wrote([3, "09:52"], "Elle a raison ! Marchez un peu dans la maison, sans porter de choses lourdes."),
      said([2, "18:05"], "J'ai marché jusqu'à la mosquée et retour. Pas de douleur."),
      wrote([2, "18:30"], "Bravo, c'est une belle étape. Et la cicatrice, a-t-elle changé d'aspect ?"),
      said([2, "18:41"], "Non, elle est sèche. Mon fils a regardé."),
      said([1, "20:15"], "Docteur, dois-je garder le bracelet la nuit aussi ?"),
      wrote([1, "20:32"], "Oui, s'il vous plaît. La nuit aide à connaître vos habitudes. Dites-moi s'il vous gêne pour dormir."),
      said([1, "20:36"], "D'accord docteur. Bonne soirée."),
    ],
  },
  {
    id: "salma", account: true, hour: 26, unread: 2,
    shows: "Low mood and money worry, two messages waiting for an answer",
    lines: [
      wrote([4, "10:20"], "Bonjour Mme Salma. Comment va votre respiration depuis votre retour ?"),
      said([4, "11:02"], "Mieux qu'à l'hôpital. Je monte l'escalier en une fois maintenant."),
      wrote([4, "11:15"], "Quelle bonne nouvelle, merci de me le dire. Continuez à votre rythme."),
      said([2, "21:48"], "Docteur, je dors mal. Je me sens seule depuis que ma fille est repartie à Sfax."),
      wrote([1, "08:10"], "Je comprends, la maison doit sembler bien vide. Merci de me l'avoir confié. À quel moment de la journée est-ce le plus dur ?"),
      said([1, "08:55"], "Le soir surtout. Merci de demander."),
      tapped([1, "09:01"], "mood3", 14),
      tapped([1, "09:03"], "badSleep", 14),
      said(95, "Le laboratoire demande 85 dinars pour les analyses. C'est trop cher pour moi ce mois-ci."),
      said(88, "Est-ce que je peux attendre le mois prochain ?"),
    ],
  },
  {
    id: "youssef", account: true, hour: 34, unread: 0,
    shows: "Healthy athlete, back to sport, a slow pulse that is normal for him",
    lines: [
      said([5, "17:30"], "Bonjour docteur, ma montre dit que mon pouls est à 47. C'est grave ?"),
      wrote([5, "17:52"], "Bonjour Youssef. Vous avez raison de demander. Chez vous, il est autour de 49 au repos : c'est votre habitude, et elle est suivie ici."),
      said([5, "17:55"], "Ouf, je suis soulagé."),
      tapped([1, "19:20"], "effort", 20),
      said([1, "19:22"], "Première séance de vélo avec le kiné. Le genou a tenu !"),
      wrote([1, "19:40"], "Bravo ! Avez-vous senti une gêne après, au repos ?"),
      said([1, "19:44"], "Non, rien du tout."),
      tapped([1, "21:00"], "well", 22),
    ],
    decisions: [{ hour: 22, text: "Poursuivre la rééducation, revoir le genou à la prochaine visite" }],
  },
  {
    id: "fatma",
    person: { name: "Fatma R.", age: 63, city: "Monastir", context: "Retour à domicile après une opération de la hanche", history: "Diabète", scenario: { seed: 41, complication: true, normal: { hr: 74, sbp: 128 } } },
    account: true, hour: 18, unread: 3,
    shows: "ALERT now, says she is fine and does not want to disturb. Nobody has answered yet; one report to read",
    lines: [
      wrote([2, "10:05"], "Bonjour Mme Fatma, comment se passe la marche avec les béquilles ?"),
      said([2, "10:31"], "Bonjour docteur. Doucement, mais ça va."),
      wrote([2, "10:40"], "Très bien. Prenez votre temps, et appelez-moi si quelque chose change."),
      tapped(41, "well", 15),
      tapped(38, "bother", 15),
      said(33, "Ce n'est rien docteur, je suis juste un peu fatiguée. Je ne veux pas vous déranger pour ça."),
    ],
    reports: [{ hour: 18, validated: false }],
  },
  {
    id: "mongi",
    person: { name: "Mongi T.", age: 71, city: "Ksar Hellal", context: "Retour à domicile après une opération de la prostate", history: "Hypertension", scenario: { seed: 52, complication: true, normal: { hr: 78, sbp: 142 } } },
    account: true, hour: 30, unread: 0,
    shows: "Alert already handled: decisions, an approved report, a caring conversation",
    lines: [
      tapped([1, "14:06"], "noPain", 9),
      said([1, "14:08"], "Je n'ai pas mal. Mais mon fils dit que je suis rouge. J'ai peur de retourner à l'hôpital."),
      wrote([1, "14:15"], "C'est normal d'avoir peur après ce que vous avez vécu. Vos mesures ont changé, même sans douleur. Je préfère vous voir aujourd'hui. Qu'est-ce qui vous inquiète le plus ?"),
      said([1, "14:21"], "Qu'on me garde encore dix jours."),
      wrote([1, "14:26"], "Je vous entends. Nous allons regarder cela ensemble, et je vous expliquerai chaque étape. Votre fils peut-il vous accompagner à 16 h ?"),
      said([1, "14:30"], "Oui il vient. Merci docteur, je me sens mieux de vous avoir parlé."),
      tapped([1, "14:32"], "fever", 11),
    ],
    decisions: [
      { hour: 10, text: "Voir le patient aujourd'hui à 16 h, son fils l'accompagne" },
      { hour: 14, text: "Patient examiné, orienté vers le service qui l'a opéré" },
    ],
    reports: [{ hour: 10, validated: true }, { hour: 30, validated: false }],
  },
  {
    id: "amira",
    person: { name: "Amira S.", age: 34, city: "Sousse", context: "Retour à domicile après une césarienne", history: "", scenario: { seed: 63, complication: false, normal: { hr: 76, sbp: 112 } } },
    account: true, hour: 12, unread: 0,
    shows: "The doctor answers coldly three times: press \"Relire mon écoute\"",
    lines: [
      said([3, "07:50"], "Bonjour docteur, le bébé pleure toute la nuit et j'ai peur de mal faire."),
      wrote([3, "12:30"], "Le contrôle est prévu jeudi à 10 h."),
      said([2, "22:14"], "Je suis triste sans raison, je pleure souvent."),
      wrote([1, "11:05"], "Bien reçu. Apportez votre carnet jeudi."),
      said([1, "11:20"], "D'accord. Désolée de vous déranger."),
      wrote([1, "11:21"], "Merci. À jeudi."),
      tapped([1, "11:25"], "mood4", 8),
    ],
  },
  {
    id: "noura",
    person: { name: "Noura H.", age: 47, city: "Mahdia", context: "Suivi de l'hypertension", history: "Hypertension, fume dix cigarettes par jour", scenario: { seed: 64, complication: false, normal: { hr: 70, sbp: 138 } } },
    account: true, hour: 20, unread: 1, aiReads: false,
    shows: "Refuses that the AI reads her messages: compare \"Vue d'ensemble\" with \"Messages\"",
    lines: [
      said([2, "13:10"], "Bonjour docteur. Je préfère que ce que j'écris reste entre nous, pas avec une machine."),
      wrote([2, "13:35"], "Je comprends tout à fait, c'est votre droit. Votre choix est enregistré, et moi, je vous lis toujours."),
      said([2, "13:38"], "Merci, cela me rassure."),
      wrote([1, "09:00"], "Où en êtes-vous avec l'idée d'arrêter de fumer ? Nous pouvons en parler sans jugement."),
      said(150, "J'ai tenu deux jours, puis il y a eu des problèmes au travail. J'ai honte de vous le dire."),
    ],
  },
  {
    id: "ali",
    person: { name: "علي ب.", age: 58, city: "القيروان", context: "العودة إلى البيت بعد عملية في القلب", history: "السكري", scenario: { seed: 75, complication: false, normal: { hr: 66, sbp: 131 } } },
    account: true, hour: 16, unread: 1,
    shows: "Writes in Arabic: log in at /ar/login",
    lines: [
      wrote([2, "09:30"], "صباح الخير سي علي، كيف حالك بعد العودة إلى البيت؟"),
      said([2, "09:58"], "صباح النور دكتور. الحمد لله، أمشي قليلًا كل صباح."),
      wrote([2, "10:10"], "أحسنت! استمرّ خطوة بخطوة، ولا تحمل أشياء ثقيلة."),
      said(60, "دكتور، أخاف أن يتوقف قلبي وأنا نائم."),
    ],
  },
  {
    id: "leila",
    person: { name: "Leïla M.", age: 39, city: "Monastir", context: "Suivi après une hospitalisation pour asthme", history: "Asthme", scenario: { seed: 11, complication: false, normal: { hr: 72, sbp: 118 }, attackAt: 9 } },
    account: false, hour: 0, unread: 0, lines: [],
    shows: "Run the 48 hours: her oxygen drops and the alert is immediate, at hour 9. Has not joined yet: open \"Dossier\", \"Créer un code\", then join with a new patient account",
  },
];

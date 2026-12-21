// NEWS2 points, from the RCP Chart 1 (see docs/NEWS2.md). SpO2 scale 1 only.
export type Vitals = {
  rr: number; // breaths per minute
  spo2: number; // % oxygen in the blood
  sbp: number; // systolic blood pressure, mmHg
  hr: number; // pulse per minute
  temp: number; // °C
  onOxygen?: boolean;
  confused?: boolean;
};

export function news2(v: Vitals) {
  const temp = Math.round(v.temp * 10) / 10;
  const points = {
    rr: v.rr <= 8 ? 3 : v.rr <= 11 ? 1 : v.rr <= 20 ? 0 : v.rr <= 24 ? 2 : 3,
    spo2: v.spo2 <= 91 ? 3 : v.spo2 <= 93 ? 2 : v.spo2 <= 95 ? 1 : 0,
    oxygen: v.onOxygen ? 2 : 0,
    sbp: v.sbp <= 90 ? 3 : v.sbp <= 100 ? 2 : v.sbp <= 110 ? 1 : v.sbp <= 219 ? 0 : 3,
    hr: v.hr <= 40 ? 3 : v.hr <= 50 ? 1 : v.hr <= 90 ? 0 : v.hr <= 110 ? 1 : v.hr <= 130 ? 2 : 3,
    consciousness: v.confused ? 3 : 0,
    temp: temp <= 35 ? 3 : temp <= 36 ? 1 : temp <= 38 ? 0 : temp <= 39 ? 1 : 2,
  };
  const total = Object.values(points).reduce((a, b) => a + b, 0);
  // Urgent review: medium total or more, or any single value scoring 3.
  const urgent = total >= 5 || Object.values(points).includes(3);
  return { points, total, urgent };
}

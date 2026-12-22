// Edit here if the team changes the JSON field names.
#include "config.h"
#include "link.h"

static String num(float v) { return isnan(v) ? String("null") : String(v, 1); }

String toJson(const Reading& r) {
  return "{\"patient\":" + String(PATIENT_ID) + ",\"bpm\":" + String(r.bpm) +
         ",\"room_temp\":" + num(r.roomTemp) + ",\"humidity\":" + num(r.humidity) +
         ",\"sos\":" + (r.sos ? "true" : "false") + "}";
}

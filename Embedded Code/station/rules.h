#pragma once
#include <Arduino.h>
#include "config.h"

// Priority: SOS, then server, then local limits. Empty = all normal.
inline String decideAlert(int bpm, bool sos, const String& server) {
  if (sos) return "SOS";
  if (server.length() > 0) return server;
  if (bpm > BPM_HIGH || bpm < BPM_LOW) return "CHECK HEART RATE";
  return "";
}

#pragma once

struct Reading {
  int bpm = 0;            // simulated by the potentiometer
  float roomTemp = NAN;   // NAN = sensor error
  float humidity = NAN;
  bool sos = false;       // SOS not yet delivered
};

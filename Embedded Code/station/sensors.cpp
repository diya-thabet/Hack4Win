#include <DHT.h>
#include "config.h"
#include "sensors.h"

static DHT dht(PIN_DHT, DHT11);
static volatile uint32_t presses = 0;
static volatile unsigned long lastPress = 0;
static unsigned long lastDht = 0;

IRAM_ATTR static void onButton() {
  unsigned long now = millis();
  if (digitalRead(PIN_BTN) == LOW && now - lastPress > 50) presses = presses + 1;
  lastPress = now;
}

void sensorsBegin() {
  pinMode(PIN_BTN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BTN), onButton, CHANGE);
  dht.begin();
}

void sensorsRead(Reading& r) {
  r.bpm = map(analogRead(A0), 0, 1023, 40, 180);
  if (lastDht == 0 || millis() - lastDht >= DHT_MS) {
    lastDht = millis();
    r.roomTemp = dht.readTemperature();
    r.humidity = dht.readHumidity();
  }
}

uint32_t sosPresses() { return presses; }

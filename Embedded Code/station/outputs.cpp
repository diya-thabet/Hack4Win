#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "config.h"
#include "outputs.h"

static LiquidCrystal_I2C lcd(LCD_ADDR, 16, 2);
static unsigned long lastBeep = 0;

static void line(uint8_t row, String text) {
  while (text.length() < 16) text += ' ';   // overwrite, no flicker
  lcd.setCursor(0, row);
  lcd.print(text.substring(0, 16));
}

void outputsBegin() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUZ, OUTPUT);
  Wire.begin(PIN_SDA, PIN_SCL);
  lcd.init();
  lcd.backlight();
}

void outputsUpdate(const Reading& r, const String& alert, bool ring, bool online) {
  bool alarm = alert.length() > 0;
  digitalWrite(PIN_LED, ring);
  if (!ring) noTone(PIN_BUZ);
  if (ring && millis() - lastBeep >= 1000) {
    lastBeep = millis();
    tone(PIN_BUZ, 2000, 400);
  }
  line(0, "BPM(sim):" + String(r.bpm));
  if (alarm) line(1, alert);
  else line(1, (isnan(r.roomTemp) ? String("Room:--") : "Room:" + String(r.roomTemp, 1) + "C")
                 + (online ? "" : " OFF"));
}

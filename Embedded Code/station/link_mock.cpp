// Fake server. Type in Serial Monitor (115200, newline):
//   any text = server alert, "ok" = clear, "off" / "on" = cut or restore link
#include "config.h"
#include "link.h"
#if USE_MOCK_API

static String fakeAlert, input;
static bool up = true;

void linkBegin() { Serial.println("MOCK API ready"); }

void linkPoll() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c != '\n') { if (c != '\r') input += c; continue; }
    if (input == "off") up = false;
    else if (input == "on") up = true;
    else if (input == "ok") fakeAlert = "";
    else fakeAlert = input;
    input = "";
  }
}

bool linkSend(const Reading& r, String& alert) {
  Serial.println(toJson(r));
  if (!up) return false;
  alert = fakeAlert;
  return true;
}
#endif

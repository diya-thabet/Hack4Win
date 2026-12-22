// Main loop: wires the modules together. No pin or API details here.
#include "config.h"
#include "types.h"
#include "sensors.h"
#include "outputs.h"
#include "rules.h"
#include "link.h"

Reading reading;
String serverAlert;
bool online = false;
uint32_t sosRequests = 0, handledRequests = 0;   // SOS asked / delivered
uint32_t seenPresses = 0;      // presses already noticed
bool alarmOn = false, muted = false;
unsigned long sosUntil = 0, lastRefresh = 0, lastSend = 0;

void setup() {
  Serial.begin(115200);
  sensorsBegin();
  outputsBegin();
  linkBegin();
}

void loop() {
  linkPoll();
  unsigned long now = millis();
  if (now - lastRefresh < REFRESH_MS) return;
  lastRefresh = now;

  sensorsRead(reading);
  uint32_t presses = sosPresses();
  if (presses != seenPresses) {
    seenPresses = presses;
    if (alarmOn) {            // alarm ringing: this press stops it
      muted = true;
      sosUntil = now;
    } else {                  // quiet: this press starts an SOS
      muted = false;
      sosUntil = now + SOS_HOLD_MS;
      sosRequests++;
    }
  }
  reading.sos = sosRequests != handledRequests;

  if (now - lastSend >= SEND_MS) {
    lastSend = now;
    String reply;
    online = linkSend(reading, reply);
    serverAlert = online ? reply : "";
    if (online && reading.sos) handledRequests = sosRequests;
  }

  bool sosActive = (long)(sosUntil - millis()) > 0;
  String alert = decideAlert(reading.bpm, sosActive, serverAlert);
  if (alert.length() == 0) muted = false;   // back to normal: re-arm
  alarmOn = alert.length() > 0 && !muted;
  outputsUpdate(reading, alert, alarmOn, online);
}

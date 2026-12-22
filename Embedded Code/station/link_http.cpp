// Real API. Assumed contract: POST JSON, 200 + plain-text alert (empty = none).
#include "config.h"
#include "link.h"
#if !USE_MOCK_API
#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

void linkBegin() { WiFi.mode(WIFI_STA); WiFi.begin(WIFI_SSID, WIFI_PASS); }
void linkPoll() {}

bool linkSend(const Reading& r, String& alert) {
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClient client;
  HTTPClient http;
  http.setTimeout(1500);
  if (!http.begin(client, API_URL)) return false;
  http.addHeader("Content-Type", "application/json");
  bool ok = http.POST(toJson(r)) == 200;
  if (ok) { alert = http.getString(); alert.trim(); }
  http.end();
  return ok;
}
#endif

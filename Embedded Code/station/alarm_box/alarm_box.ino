// MedTwin alarm box: NodeMCU ESP8266 + LCD 16x2 I2C + LED + button + buzzer.
// The app decides everything. The box only asks, shows, rings, sends the button.
//
// Wi-Fi, server address and box code are in secrets.h.
// Board: "NodeMCU 1.0 (ESP-12E Module)".  Library: "LiquidCrystal I2C".

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Ticker.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "secrets.h"

// ---------- Wiring ----------
const uint8_t PIN_SCL = D1;
const uint8_t PIN_SDA = D2;
const uint8_t PIN_LED = D6;   // with a 220-330 ohm resistor
const uint8_t PIN_BTN = D7;   // button to GND, internal pull-up
const uint8_t PIN_BUZ = D8;

// ---------- Timing (ms) ----------
const unsigned long OFFLINE_MS   = 15000;  // no answer for this long: "Pas de reseau"
const unsigned long ACK_RETRY_MS = 2000;
const unsigned long PAGE_MS      = 2500;   // lines 1-2, then lines 3-4
const unsigned long DEBOUNCE_MS  = 30;
const uint16_t      HTTP_TIMEOUT_MS = 5000;

const bool TEST_MODE = sizeof(TEST_QUERY) > 1;

struct State {
  bool ring = false;
  int level = 0;
  unsigned long poll = 2000;
  String alert;
  String line[4];
};

State shown;                 // last answer of the server
String pendingAck;           // alert seen by the doctor, not yet accepted by the server
String silencedAlert;        // never ring again for this one
bool gotAnswer = false;      // at least one good answer since the start
bool badKey = false;         // the server answered 401
unsigned long lastOk = 0, nextPoll = 0, nextAck = 0;

// ---------- LED, buzzer, button ----------
// These run from an interrupt and a timer, so they keep working while the
// main loop waits for the network.
volatile bool ringing = false;
volatile bool pressed = false;       // a press on a ringing alert, not yet handled
volatile uint8_t ringLevel = 0;
volatile bool buttonArmed = false;   // button went down, press not yet counted
volatile unsigned long downAt = 0;
Ticker outputsTicker;

IRAM_ATTR void acceptPress() {
  buttonArmed = false;
  if (!ringing) return;
  ringing = false;                   // silence at once, before any network
  pressed = true;
  digitalWrite(PIN_LED, LOW);
}

IRAM_ATTR void onButtonChange() {
  unsigned long now = millis();
  if (digitalRead(PIN_BTN) == LOW) {
    downAt = now;
    buttonArmed = true;
  } else if (buttonArmed) {
    if (now - downAt >= DEBOUNCE_MS) acceptPress();
    else buttonArmed = false;        // bounce or electrical noise
  }
}

// Every 20 ms.
void outputsTick() {
  static unsigned long lastBeep = 0;
  static bool wasRinging = false;
  unsigned long now = millis();

  noInterrupts();
  if (buttonArmed && digitalRead(PIN_BTN) == LOW && now - downAt >= DEBOUNCE_MS) acceptPress();
  bool on = ringing;
  digitalWrite(PIN_LED, on);
  interrupts();

  if (!on) {
    if (wasRinging) noTone(PIN_BUZ);
    wasRinging = false;
    return;
  }

  unsigned long period = 1500, beep = 200;             // level 1: slow
  if (ringLevel == 2) { period = 500; beep = 200; }    // level 2: faster
  if (ringLevel >= 3) { period = 300; beep = 240; }    // level 3: almost continuous
  if (!wasRinging || now - lastBeep >= period) {
    lastBeep = now;
    tone(PIN_BUZ, 2000, beep);
  }
  wasRinging = true;
}

// ---------- Screen ----------
LiquidCrystal_I2C* lcd = nullptr;
String onScreen[2];

bool i2cAnswers(uint8_t address) {
  Wire.beginTransmission(address);
  return Wire.endTransmission() == 0;
}

void screenBegin() {
  Wire.begin(PIN_SDA, PIN_SCL);
  // PCF8574 boards use 0x20-0x27, PCF8574A boards use 0x38-0x3F.
  uint8_t found = 0;
  for (uint8_t a = 0x20; a <= 0x3F && !found; a++) {
    if ((a <= 0x27 || a >= 0x38) && i2cAnswers(a)) found = a;
  }
  if (!found) {
    Serial.println("LCD not found: check VCC, GND, D2=SDA, D1=SCL");
    return;
  }
  Serial.printf("LCD found at 0x%02X\n", found);
  lcd = new LiquidCrystal_I2C(found, 16, 2);
  lcd->init();
  lcd->backlight();
}

void showRow(uint8_t row, String text) {
  text = text.substring(0, 16);
  while (text.length() < 16) text += ' ';
  if (!lcd || onScreen[row] == text) return;   // redraw only what changes
  onScreen[row] = text;
  lcd->setCursor(0, row);
  lcd->print(text);
}

void show(const String& a, const String& b) {
  showRow(0, a);
  showRow(1, b);
}

void screenUpdate() {
  unsigned long now = millis();
  bool wifi = WiFi.status() == WL_CONNECTED;
  bool offline = now - lastOk >= OFFLINE_MS;
  bool secondPage = (now / PAGE_MS) % 2;

  if (badKey) { show("Erreur 401", "Code du boitier"); return; }

  // Offline with an alert: show both in turn. Offline and calm: never say "OK".
  if (offline && (shown.alert.length() == 0 || secondPage)) {
    show("Pas de reseau", wifi ? "Serveur muet" : "WiFi coupe");
    return;
  }
  if (!gotAnswer) { show("MedTwin", wifi ? "Connexion app..." : "Connexion WiFi.."); return; }

  if (secondPage && (shown.line[2].length() || shown.line[3].length())) {
    show(shown.line[2], shown.line[3]);
    return;
  }
  String second = shown.line[1];
  if (shown.alert.length() && shown.alert == pendingAck) second = "Vu, envoi...";
  if (TEST_MODE && shown.alert.length() && shown.alert == silencedAlert) second = "Vu (test)";
  show(shown.line[0], second);
}

// ---------- JSON (one flat object, so no library is needed) ----------
int valueStart(const String& json, const char* key) {
  String k = String('"') + key + '"';
  int i = json.indexOf(k + ':');
  if (i < 0) return -1;
  i += k.length() + 1;
  while (json[i] == ' ') i++;
  return i;
}

String jsonText(const String& json, const char* key) {
  String out;
  int i = valueStart(json, key);
  if (i < 0 || json[i] != '"') return out;
  for (i++; i < (int)json.length() && json[i] != '"'; i++) {
    char c = json[i];
    if (c == '\\') {
      c = json[++i];
      if (c == 'u') { i += 4; c = '?'; }
    }
    out += c;
  }
  return out;
}

long jsonNumber(const String& json, const char* key, long fallback) {
  int i = valueStart(json, key);
  return i < 0 ? fallback : json.substring(i).toInt();
}

bool jsonTrue(const String& json, const char* key) {
  int i = valueStart(json, key);
  return i >= 0 && json.startsWith("true", i);
}

// ---------- State ----------
// A press always concerns the alert that was on the screen at that moment.
void handlePress() {
  if (!pressed) return;
  pressed = false;
  silencedAlert = shown.alert;
  if (TEST_MODE) return;             // invented alert: nothing to send
  // If an older press is still unsent, it is replaced: that alert rings again.
  pendingAck = shown.alert;
  nextAck = millis();
}

bool applyAnswer(String body) {
  body.trim();
  if (!body.startsWith("{") || !body.endsWith("}") || valueStart(body, "ring") < 0) {
    Serial.println("Answer is not the expected JSON");
    return false;
  }
  handlePress();                     // before the alert on the screen changes

  shown.ring  = jsonTrue(body, "ring");
  shown.level = jsonNumber(body, "level", 0);
  shown.poll  = constrain(jsonNumber(body, "poll", 2000), 500L, 60000L);
  shown.alert = jsonText(body, "alert");
  shown.line[0] = jsonText(body, "line1");
  shown.line[1] = jsonText(body, "line2");
  shown.line[2] = jsonText(body, "line3");
  shown.line[3] = jsonText(body, "line4");

  // The server knows about the press: the same alert may ring again later.
  if (!shown.ring && pendingAck.length() == 0) silencedAlert = "";

  bool silenced = shown.alert.length() && shown.alert == silencedAlert;
  ringLevel = shown.level;
  ringing = shown.ring && !silenced;

  gotAnswer = true;
  lastOk = millis();
  return true;
}

void showUnpaired() {
  shown = State();
  shown.line[0] = "Boitier a relier";
  shown.line[1] = "Code dans l'app";
  ringing = false;
  gotAnswer = true;
  lastOk = millis();
}

// ---------- Network ----------
// One client for the whole life of the box: the https connection stays open
// between questions, so only the first one is slow.
BearSSL::WiFiClientSecure secureClient;
WiFiClient plainClient;
HTTPClient http;

// ackBody empty: ask (GET). Otherwise: send the button (POST).
int request(const String& ackBody, String& answer) {
  bool post = ackBody.length() > 0;
  String url = String(API_BASE) + (post ? "/api/device/ack" : "/api/device" TEST_QUERY);
  bool https = url.startsWith("https");
  WiFiClient& client = https ? static_cast<WiFiClient&>(secureClient) : plainClient;

  if (!http.begin(client, url)) return -1;
  http.addHeader("X-Device-Key", DEVICE_KEY);
  if (post) http.addHeader("Content-Type", "application/json");
  int code = post ? http.POST(ackBody) : http.GET();
  if (code > 0) answer = http.getString();
  http.end();
  if (code < 0) client.stop();       // broken connection: start a new one next time

  Serial.printf("%s %d  heap %u\n", post ? "ACK" : "GET", code, ESP.getFreeHeap());
  badKey = code == 401;
  return code;
}

void sendAck() {
  String sent = pendingAck, answer;
  int code = request("{\"alert\":\"" + sent + "\"}", answer);

  if (code == 200) {
    pendingAck = "";
    if (applyAnswer(answer)) nextPoll = millis() + shown.poll;
    else nextPoll = millis();
    return;
  }
  if (code == 400) {                 // alert not accepted: ask again
    pendingAck = "";
    silencedAlert = "";
  } else if (code == 403) {          // no doctor linked to this box
    pendingAck = "";
    silencedAlert = "";
    showUnpaired();
  } else {
    nextAck = millis() + ACK_RETRY_MS;   // stay silent, send again
  }
  nextPoll = millis();               // a new alert must not wait behind a failed press
}

void askServer() {
  String answer;
  int code = request("", answer);
  if (code == 200) applyAnswer(answer);
  // Anything else: keep the last state and try again.
  nextPoll = millis() + shown.poll;
}

// ---------- Main ----------
void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUZ, OUTPUT);
  digitalWrite(PIN_LED, LOW);
  digitalWrite(PIN_BUZ, LOW);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("\nMedTwin alarm box");

  screenBegin();
  attachInterrupt(digitalPinToInterrupt(PIN_BTN), onButtonChange, CHANGE);
  outputsTicker.attach_ms(20, outputsTick);

  // Certificate not checked: acceptable for a demo with invented patients only.
  secureClient.setInsecure();
  http.setReuse(true);
  http.setTimeout(HTTP_TIMEOUT_MS);

  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
}

void loop() {
  handlePress();
  screenUpdate();

  if (WiFi.status() == WL_CONNECTED) {
    unsigned long now = millis();
    if (pendingAck.length() && (long)(now - nextAck) >= 0) sendAck();
    else if ((long)(now - nextPoll) >= 0) askServer();
  }
  delay(5);   // lets the Wi-Fi work; the button does not depend on it
}

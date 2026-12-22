#pragma once
#include <Arduino.h>

// 1 = no network, fake server.  0 = real API over Wi-Fi.
#define USE_MOCK_API 1

#define WIFI_SSID "your-wifi"
#define WIFI_PASS ""
#define API_URL   "http://192.168.1.10:5000/api/measurements"
#define PATIENT_ID 1

const uint8_t PIN_SCL = D1, PIN_SDA = D2, PIN_DHT = D5;
const uint8_t PIN_LED = D6, PIN_BTN = D7, PIN_BUZ = D8;
const uint8_t LCD_ADDR = 0x3F;   // try 0x3F if the screen stays blank

const unsigned long REFRESH_MS = 250, SEND_MS = 2000;
const unsigned long DHT_MS = 2000, SOS_HOLD_MS = 10000;
const int BPM_LOW = 50, BPM_HIGH = 120;   // demo values, not medical

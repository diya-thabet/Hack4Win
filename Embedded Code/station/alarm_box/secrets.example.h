#pragma once
// Copy this file to secrets.h and fill it in. secrets.h is never committed.

// 2.4 GHz only. No Wi-Fi with a login page.
#define WIFI_SSID "your-wifi"
#define WIFI_PASS "your-password"

// Online:  "https://medtwin-ia.vercel.app"
// Offline: "http://192.168.1.20:3001"  (the address printed by pnpm demo)
#define API_BASE "https://medtwin-ia.vercel.app"

// Code of this box, random. Type it once in the app:
// Patients > Boitier d'alerte > Relier
#define DEVICE_KEY "your-box-code"

// Invented answers, to test the wiring. Leave "" for the real service.
//   "?test=ringing&level=1"  (or 2, 3)   "?test=calm"   "?test=seen&level=2"
#define TEST_QUERY ""

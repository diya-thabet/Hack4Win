# Alarm box (ESP8266): integration guide

For the person who programs the box. The app decides everything (who, how serious, which words).
The box only does four things: **ask, show, ring, send the button**.

```
 every 2 seconds     GET  /api/device        "must I ring? what do I show?"
 button pressed      POST /api/device/ack    "the doctor has seen it"
```

Address: `https://medtwin-ia.vercel.app` (online) or `http://<address of the laptop>:3001` (offline, see the end).

## 1. Start now, with invented answers

No account and no code needed. Open these in a browser, or call them from the box:

| Address | Answer |
|---|---|
| `/api/device?test=calm` | nothing to do |
| `/api/device?test=ringing&level=1` (or 2, 3) | ring |
| `/api/device?test=seen&level=2` | already seen, silent |
| `/api/device?test=unpaired` | no doctor has linked this box |

## 2. The code of the box

- Invent one code for the box: **at least 10 random letters and digits**. Write it once in the program, never change it.
- Send it with every request, in the header `X-Device-Key`.
- The doctor types the same code once in the app: *Patients*, *Boîtier d'alerte*, *Relier*. The box then belongs to that doctor.
- A new demo account? Type the same code again. **The box never needs to be programmed again.**
- The code is a password: this repository is public, so do not commit it. Capitals, spaces and dashes do not matter.

## 3. Ask: `GET /api/device`

```
GET /api/device HTTP/1.1
Host: medtwin-ia.vercel.app
X-Device-Key: <code of the box>
```

```json
{
  "state": "ringing",
  "ring": true,
  "alert": "a98f83f2-d024-449b-ba38-546adea66ff4.2.0",
  "level": 2,
  "name": "Hedi B.",
  "label": "URGENT",
  "reason": "Respiration 22",
  "waiting": 1,
  "line1": "Hedi B.",
  "line2": "URGENT 2/3",
  "line3": "Respiration 22",
  "line4": "+1 en attente",
  "poll": 2000
}
```

| Field | Meaning |
|---|---|
| `ring` | **The only field that commands the red LED and the buzzer.** true: on. false: off. |
| `state` | `calm`, `ringing`, `seen` (the doctor pressed; still shown, silent), `unpaired` (type the code in the app) |
| `alert` | Name of what is on the screen. Send it back unchanged when the button is pressed. Empty if there is nothing. Up to 60 characters. |
| `level` | 0 nothing, 1 to check, 2 urgent, 3 critical |
| `line1` to `line4` | Ready to print: 16 characters at most, no accents, no Arabic. On a 16x2 screen, print `line1` and `line2` (or alternate with 3 and 4). |
| `waiting` | How many other patients are ringing too |
| `name`, `label`, `reason` | The same words, not cut |
| `poll` | Milliseconds before the next question |

Add `?lang=en` for English words. French is the default.

The body is always under 500 characters.

## 4. The button: `POST /api/device/ack`

```
POST /api/device/ack HTTP/1.1
Host: medtwin-ia.vercel.app
X-Device-Key: <code of the box>
Content-Type: application/json

{"alert":"a98f83f2-d024-449b-ba38-546adea66ff4.2.0"}
```

The answer has **the same shape as the GET**: use it at once to refresh the screen. If another patient is ringing, it is already the next one.

What the press means: "I know, I will decide". The sound stops. The alert is **not** closed: it stays in the app, with the time ("Vu à 14:32").
The box rings again only if the same patient gets worse (level 1 to 2, 2 to 3), or writes a new worrying message.

## 5. Errors

| Status | Meaning | What the box does |
|---|---|---|
| 200 | normal | follow `ring` and the lines |
| 400 (button) | `alert` was changed or empty | ask again with GET |
| 401 | no header `X-Device-Key` | program error |
| 403 (button) | box not linked | show "Code dans l'app" |
| 503, or no answer | network or server problem | **keep the last state**, try again |

## 6. Behaviour that makes it reliable

1. **Do not block.** No long `delay`: the button must be read all the time, also between two questions.
2. **Press: silence at once**, then send the POST. If it fails, stay silent for this `alert` and send it again until the answer is 200.
3. **A different `alert` with `ring: true` always rings**, even just after a press.
4. **No answer for 15 seconds:** show "Pas de reseau". Never show "OK" when the box does not know.
5. Different sound for each level is a nice touch: 1 slow beeps, 2 faster, 3 almost continuous.
6. Redraw the screen only when the text changes, or it flickers. Pad each line with spaces to 16 characters.
7. Ignore button bounces (about 50 ms).

## 7. ESP8266 traps

- **Wi-Fi 2.4 GHz only.** A phone hotspot must be set to 2.4 GHz (iPhone: "Maximize Compatibility").
- **School Wi-Fi with a login page does not work.** Use a phone hotspot.
- **https:** the online address needs a secure client (BearSSL, included in the ESP8266 package). Not checking the certificate is acceptable for this demo with invented patients, never for real ones. A connection takes 1 to 2 seconds and a lot of memory: keep one client object, do not create it at each question.
- `http://` on the online address answers with a redirect, not with data.
- **The answer may come in pieces** (chunked). Read it with the HTTP library's function that returns the whole text, not from the raw connection.
- Any JSON library works; the object is flat.

Suggested pins on a NodeMCU / D1 mini, chosen because they do not disturb the start of the chip:

| Part | Pin | Note |
|---|---|---|
| LCD with I2C board | D2 (SDA), D1 (SCL) | address often 0x27 or 0x3F. A board powered with 5 V may pull these pins to 5 V; the chip expects 3.3 V |
| Red LED | D5 | with a 220 to 330 ohm resistor |
| Buzzer | D6 | through a small transistor if it needs more than about 10 mA |
| Button | D7 to GND | use the internal pull-up: pressed reads LOW |

## 8. Compare with a box that works

This plays a box on the computer; Enter is the button. Use a **different** code from the real box, or both answer together.

```powershell
node scripts/box.mjs https://medtwin-ia.vercel.app MY-TEST-CODE
```

The app also shows a copy of the box's screen, with its button, on the page *Boîtier d'alerte*. If the hardware fails on stage, use that.

## 9. Without internet

Run `pnpm demo` on the laptop. It prints an address like `http://192.168.1.20:3001`: use it in the box (plain http, faster).
Laptop and box must be on the same Wi-Fi, and Windows must allow the connection when it asks. The address can change with the network: make it easy to edit in the program.

## 10. Test list before the stage

- [ ] The box starts: "Boitier a relier". Type the code: the app says "Boîtier connecté".
- [ ] Choose Hédi, open his file, press "Lancer les 48 heures": at hour 12 the box rings, level 1.
- [ ] Press the button: silence, the app says "Vu à ...".
- [ ] Press "Continuer": it rings again at hour 30 (level 2) and hour 34 (level 3).
- [ ] Put Hédi back at hour 0 (round arrow): the box is calm.
- [ ] Turn the Wi-Fi off, then on: the box says so, then comes back alone.

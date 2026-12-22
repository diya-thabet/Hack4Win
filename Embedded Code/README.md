# Program of the alarm box (ESP8266)

- `station/alarm_box/`: **the box used in the demo.** It asks the app for alerts, shows them, rings, and sends the button.
- `station/` (the other files): a first prototype with a temperature sensor and a fake server. Not used by the app.

## Use it
1. Copy `station/alarm_box/secrets.example.h` to `secrets.h` in the same folder. Write the Wi-Fi and the code of the box in it. Git ignores this file: the code is a password.
2. In the Arduino IDE, choose the board "NodeMCU 1.0 (ESP-12E Module)" and install the library "LiquidCrystal I2C".
3. Open `alarm_box.ino` and send it to the board.
4. In the app: *Patients*, *Boîtier d'alerte*, *Relier*, then type the same code.

| Part | Pin |
|---|---|
| Screen SCL, SDA | D1, D2 |
| Red light, with a 220 to 330 ohm resistor | D6 |
| Button, to GND | D7 |
| Buzzer | D8 |

How the app answers: [BOITIER-API.md](../docs/BOITIER-API.md). A demo object, not a medical alarm: the https certificate is not checked.

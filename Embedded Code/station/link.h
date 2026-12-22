#pragma once
#include <Arduino.h>
#include "types.h"

// The only interface the rest of the code knows about the server.
void linkBegin();
void linkPoll();
bool linkSend(const Reading& r, String& alert);   // true = delivered
String toJson(const Reading& r);

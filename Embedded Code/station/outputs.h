#pragma once
#include <Arduino.h>
#include "types.h"
void outputsBegin();
void outputsUpdate(const Reading& r, const String& alert, bool ring, bool online);

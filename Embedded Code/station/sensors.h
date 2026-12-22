#pragma once
#include <Arduino.h>
#include "types.h"
void sensorsBegin();
void sensorsRead(Reading& r);
uint32_t sosPresses();

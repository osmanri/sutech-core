#include <array>
#include <cassert>
#include "Arduino.h"

FakeSerial Serial;
unsigned long fake_millis = 0;

static std::array<int, 8> samples;
static size_t nextSample = 0;

static int readSoilSample(int pin) {
  assert(pin == A1);
  return samples.at(nextSample++);
}

#define analogRead readSoilSample
#include "../arduino_soil_meter/arduino_soil_meter.ino"
#undef analogRead

static void expectReading(std::array<int, 8> readings, const char* expected) {
  samples = readings;
  nextSample = 0;
  Serial.out.clear();
  loop();
  assert(nextSample == samples.size());
  assert(Serial.out == expected);
}

int main() {
  setup();
  expectReading({0, 0, 0, 0, 0, 0, 0, 0}, "Soil:0\n");
  expectReading({1023, 1023, 1023, 1023, 1023, 1023, 1023, 1023}, "Soil:1023\n");
  expectReading({380, 410, 395, 405, 400, 390, 420, 404}, "Soil:401\n");
  puts("Soil meter passed: A1, ADC limits, averaged serial output.");
}

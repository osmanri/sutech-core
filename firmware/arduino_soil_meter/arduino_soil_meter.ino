#include <Arduino.h>

constexpr uint8_t SoilPin = A1;
constexpr int SampleCount = 8;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int total = 0;
  for (int sample = 0; sample < SampleCount; ++sample) {
    total += analogRead(SoilPin);
    delay(10);
  }

  Serial.print("Soil:");
  Serial.println((total + SampleCount / 2) / SampleCount);
  delay(1000);
}

export const sensorData = {
  temperature: 28.5,
  humidity: 72.3,
  soilMoisture: 45.2,
  light: 63.8,
  ph: 6.1,
  lastUpdated: new Date().toISOString(),
};

export const actuatorData = {
  fan: false,
  pump: false,
  phPump: false,
  lamp: true,
};

export const historyData = [
  { time: "08:00", suhu: 26.1, kelembaban: 68, soil: 42, cahaya: 55, ph: 6.0 },
  { time: "09:00", suhu: 27.3, kelembaban: 70, soil: 44, cahaya: 60, ph: 6.1 },
  { time: "10:00", suhu: 28.5, kelembaban: 72, soil: 45, cahaya: 64, ph: 6.1 },
  { time: "11:00", suhu: 29.8, kelembaban: 71, soil: 43, cahaya: 70, ph: 6.2 },
  { time: "12:00", suhu: 30.2, kelembaban: 69, soil: 40, cahaya: 85, ph: 6.2 },
  { time: "13:00", suhu: 31.0, kelembaban: 67, soil: 38, cahaya: 90, ph: 6.1 },
  { time: "14:00", suhu: 30.5, kelembaban: 68, soil: 41, cahaya: 82, ph: 6.0 },
  { time: "15:00", suhu: 29.2, kelembaban: 71, soil: 44, cahaya: 72, ph: 6.1 },
];

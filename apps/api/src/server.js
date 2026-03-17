import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT || 4000;

const dashboardData = {
  metrics: {
    sensorNodes: 12,
    trackedPlants: 48,
    openAlerts: 5,
    waterUsedToday: "180 L"
  },
  moistureTrend: [
    { day: "Mon", value: 62 },
    { day: "Tue", value: 58 },
    { day: "Wed", value: 55 },
    { day: "Thu", value: 51 },
    { day: "Fri", value: 49 },
    { day: "Sat", value: 53 },
    { day: "Sun", value: 57 }
  ],
  tasks: [
    {
      id: 1,
      title: "Water tomato beds",
      time: "08:00 AM",
      detail: "Moisture dropped below target in Zone B."
    },
    {
      id: 2,
      title: "Inspect cucumber leaves",
      time: "10:30 AM",
      detail: "Image scan flagged possible mildew symptoms."
    },
    {
      id: 3,
      title: "Refill nutrient tank",
      time: "03:00 PM",
      detail: "Tank level is at 18% for the hydroponic line."
    }
  ],
  alerts: [
    {
      id: 1,
      plant: "Tomato Row A",
      status: "Needs water",
      detail: "Soil moisture is low and temperature is rising."
    },
    {
      id: 2,
      plant: "Rose Pot 12",
      status: "Check leaves",
      detail: "Brown edge pattern detected in the latest photo."
    },
    {
      id: 3,
      plant: "Basil Shelf",
      status: "Healthy",
      detail: "Conditions are stable across the last 24 hours."
    }
  ],
  diagnoses: [
    {
      id: 1,
      name: "Tomato plant #14",
      issue: "Early blight risk",
      confidence: "82%",
      action: "Remove lower affected leaves and reduce leaf wetness."
    },
    {
      id: 2,
      name: "Pepper plant #7",
      issue: "Heat stress",
      confidence: "76%",
      action: "Add shade during peak afternoon hours."
    }
  ]
};

const plants = [
  {
    id: 1,
    name: "Tomato Row A",
    location: "Greenhouse 1",
    status: "Needs water",
    moisture: "24%",
    lastUpdated: "20 minutes ago",
    variety: "Cherry Tomato",
    healthScore: 72,
    temperature: "29 C",
    humidity: "61%",
    lastDiagnosis: "Early blight risk"
  },
  {
    id: 2,
    name: "Basil Shelf",
    location: "Indoor Rack",
    status: "Healthy",
    moisture: "56%",
    lastUpdated: "12 minutes ago",
    variety: "Sweet Basil",
    healthScore: 91,
    temperature: "24 C",
    humidity: "58%",
    lastDiagnosis: "No active issue"
  },
  {
    id: 3,
    name: "Rose Pot 12",
    location: "Front Yard",
    status: "Check leaves",
    moisture: "43%",
    lastUpdated: "45 minutes ago",
    variety: "Mini Rose",
    healthScore: 78,
    temperature: "26 C",
    humidity: "54%",
    lastDiagnosis: "Leaf edge stress"
  }
];

const plantDetails = {
  1: {
    id: 1,
    name: "Tomato Row A",
    variety: "Cherry Tomato",
    location: "Greenhouse 1",
    status: "Needs water",
    healthScore: 72,
    summary:
      "Soil is drier than target and the latest image scan shows mild lower-leaf spotting.",
    metrics: {
      moisture: "24%",
      temperature: "29 C",
      humidity: "61%",
      light: "High"
    },
    careTips: [
      "Water early in the morning to reduce daytime stress.",
      "Avoid wetting lower leaves while irrigating.",
      "Inspect leaf spots again after the next watering cycle."
    ],
    activity: [
      "Image scan completed 20 minutes ago",
      "Moisture alert triggered 32 minutes ago",
      "Last manual watering recorded yesterday"
    ]
  },
  2: {
    id: 2,
    name: "Basil Shelf",
    variety: "Sweet Basil",
    location: "Indoor Rack",
    status: "Healthy",
    healthScore: 91,
    summary:
      "Environmental readings are stable and recent image checks show consistent healthy leaf color.",
    metrics: {
      moisture: "56%",
      temperature: "24 C",
      humidity: "58%",
      light: "Medium"
    },
    careTips: [
      "Keep regular watering schedule without over-saturating the soil.",
      "Rotate tray position once a week for more even growth.",
      "Pinch top growth to encourage bushier leaves."
    ],
    activity: [
      "Sensor sync completed 12 minutes ago",
      "No alerts raised in the last 48 hours",
      "Growth note added 1 day ago"
    ]
  },
  3: {
    id: 3,
    name: "Rose Pot 12",
    variety: "Mini Rose",
    location: "Front Yard",
    status: "Check leaves",
    healthScore: 78,
    summary:
      "The plant is mostly stable, but recent photos show brown edging that may indicate heat or watering stress.",
    metrics: {
      moisture: "43%",
      temperature: "26 C",
      humidity: "54%",
      light: "Direct sun"
    },
    careTips: [
      "Check afternoon exposure and add temporary shade if needed.",
      "Trim clearly damaged leaves after inspection.",
      "Monitor for changes over the next two days."
    ],
    activity: [
      "Photo flagged for review 45 minutes ago",
      "Last watering recorded this morning",
      "Outdoor heat alert issued yesterday"
    ]
  }
};

const sensors = [
  { id: 1, name: "Zone A Moisture", reading: "41%", state: "Good" },
  { id: 2, name: "Zone B Moisture", reading: "24%", state: "Low" },
  { id: 3, name: "Air Temperature", reading: "29 C", state: "Warm" },
  { id: 4, name: "Tank Level", reading: "18%", state: "Refill soon" }
];

const farmZones = [
  {
    id: "zone-a",
    plantId: 1,
    name: "Tomato Row A",
    position: [-3.4, 0.35, -1.8],
    color: "#d8a85a",
    health: 72,
    moisture: "24%",
    pest: "Medium",
    status: "Needs water"
  },
  {
    id: "zone-b",
    plantId: 2,
    name: "Basil Shelf",
    position: [0, 0.35, -1.2],
    color: "#6b9d62",
    health: 91,
    moisture: "56%",
    pest: "Low",
    status: "Healthy"
  },
  {
    id: "zone-c",
    plantId: 3,
    name: "Rose Pot 12",
    position: [3.2, 0.35, -1.7],
    color: "#c88c75",
    health: 78,
    moisture: "43%",
    pest: "Low",
    status: "Check leaves"
  },
  {
    id: "zone-d",
    plantId: 1,
    name: "Cucumber Bed",
    position: [-1.6, 0.35, 1.8],
    color: "#d67f57",
    health: 64,
    moisture: "31%",
    pest: "High",
    status: "Pest risk"
  }
];

const sensorViewNodes = [
  {
    id: "sensor-a",
    name: "Zone A Moisture",
    reading: "41%",
    state: "Good",
    position: [-3.6, 0.5, -2.8]
  },
  {
    id: "sensor-b",
    name: "Zone B Moisture",
    reading: "24%",
    state: "Low",
    position: [3.2, 0.5, -1.6]
  },
  {
    id: "sensor-c",
    name: "Air Temperature",
    reading: "29 C",
    state: "Warm",
    position: [0.4, 0.5, 2.6]
  },
  {
    id: "sensor-d",
    name: "Tank Level",
    reading: "18%",
    state: "Refill soon",
    position: [-0.8, 0.5, 0.4]
  }
];

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "plant-health-api"
  });
});

app.get("/api/dashboard", (_req, res) => {
  res.json(dashboardData);
});

app.get("/api/plants", (_req, res) => {
  res.json(plants);
});

app.get("/api/plants/:id", (req, res) => {
  const plant = plantDetails[req.params.id];

  if (!plant) {
    res.status(404).json({ message: "Plant not found" });
    return;
  }

  res.json(plant);
});

app.get("/api/sensors", (_req, res) => {
  res.json(sensors);
});

app.get("/api/diagnoses", (_req, res) => {
  res.json(dashboardData.diagnoses);
});

app.get("/api/farm-view", (_req, res) => {
  res.json({
    zones: farmZones
  });
});

app.get("/api/sensor-view", (_req, res) => {
  res.json({
    sensors: sensorViewNodes
  });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

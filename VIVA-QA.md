# Viva Questions And Answers

## 1. What is the main goal of this project?

The main goal of the project is to build a multimodal plant monitoring and decision-support system that combines sensor-style readings, image-based diagnosis, fused health assessment, alerts, and plant medical records in one full-stack platform.

## 2. What is the main contribution of this project?

The main contribution is not a standalone AI model, but the integration of heterogeneous plant-health evidence into one explainable and history-aware monitoring and diagnosis workflow. The system combines sensor-derived findings and image-derived findings into a unified plant-level health result.

## 3. Why did you use a rule-based diagnosis approach?

The rule-based approach was chosen because it is transparent, explainable, and feasible within the scope of the prototype. It allows the system to produce interpretable findings from sensor values and image cues without requiring large-scale model training infrastructure. It also makes the fusion logic easier to justify and present academically.

## 4. Is this project an AI project or a software engineering project?

It is primarily a software engineering and decision-support systems project with AI-inspired diagnostic components. The current prototype uses rule-based sensor diagnosis, HSV-based image analysis, and multimodal fusion. A stronger dataset-driven learned model is identified as a realistic upgrade path and future enhancement.

## 5. How does the sensor diagnosis work?

The backend evaluates plant readings such as moisture, temperature, pH, EC, and NPK values using predefined interpretation rules. Based on threshold and condition combinations, it derives findings such as dehydration risk, heat stress risk, nutrient uptake risk, salinity concern, or stable sensor condition.

## 6. How does the image diagnosis work?

The image diagnosis currently uses backend image processing with RGB-to-HSV conversion and pixel-level sampling. The logic evaluates visible yellowing, brown stress-like areas, and green dominance to derive findings such as possible chlorosis, leaf stress signs, healthy visual pattern, or no strong visual issue detected.

## 7. How does fusion work in this project?

Fusion combines the latest sensor diagnosis, the latest image diagnosis, and recent plant reading context into one final assessment. The fused output includes a health score, severity, likely cause, summary, confidence, and next action. This is the central plant-level result shown to the user.

## 8. Why is fusion important?

Fusion is important because plant condition is not always represented accurately by one modality alone. Sensor data reflects internal environmental conditions, while images reflect visible symptoms. Combining both creates a more meaningful and explainable health state than using either one independently.

## 9. Why is the project described as multimodal?

It is described as multimodal because it integrates more than one evidence source. In this case, the main modalities are sensor-style readings and plant images, which are interpreted separately and then combined into a unified decision-support output.

## 10. Did you use a real dataset?

The current implementation does not yet use a trained dataset-driven model in production. The image layer is currently based on HSV-driven visual analysis. However, the project has been replanned to support a stronger dataset-backed image recognition upgrade using a public plant disease dataset and a lightweight pretrained model in a future extension.

## 11. Why didn’t you train a deep learning model in the current version?

The main focus of the current prototype was building a complete and integrated full-stack decision-support platform. Training and validating a stronger learned model would require additional dataset preparation, model evaluation, and deployment work. That is a logical upgrade path, but it was separated from the core platform scope to keep the prototype coherent and deliverable.

## 12. Did you use real ESP32 hardware?

The system architecture supports ESP32-style device ingestion through an identifier-based ingestion endpoint. In the current prototype, validation was performed through backend ingestion payloads and simulated readings rather than a fully documented physical hardware deployment. This means the software integration exists, even though physical deployment validation remains limited.

## 13. Why is this still a valid FYP if some hardware was simulated?

It remains valid because the project is primarily a full-stack monitoring and diagnosis platform. The backend ingestion pipeline, persistence, diagnostic logic, fusion layer, alerts, history, and frontend workflow were all implemented and demonstrated. Simulated ingestion is acceptable for validating the software and decision-support pipeline when physical deployment is outside the final demonstrated scope.

## 14. What technologies were used?

The frontend was built with React and Vite. The backend was built with Node.js and Express. PostgreSQL was used for persistence. Jimp was used for image processing. Node's built-in test runner was used for backend verification.

## 15. How did you test the system?

The system was tested using both automated backend tests and manual scenario-based walkthroughs. Automated tests cover sensor diagnosis, fusion logic, image diagnosis behavior, and critical API validation and error handling. Manual validation was performed on fixed healthy, warning, and fused demo scenarios.

## 16. What are the main limitations?

The main limitations are that the image analysis layer is still heuristic rather than dataset-trained, physical hardware deployment was not fully validated in the final prototype, and the system is currently web-centered rather than a fully deployed mobile or automation platform.

## 17. What would you improve next?

The strongest next improvements would be integrating a real dataset-driven image model, validating the ingestion layer with deployed hardware, adding weather-aware care recommendations, expanding support for more plant species and disease conditions, and improving the dataset scale used for evaluation.

## 18. Why didn’t you implement autonomous watering?

Autonomous watering would require actuator control, hardware integration, safety logic, and deployment validation. That would significantly expand the project scope. In the current prototype, the system provides watering-related recommendations rather than direct irrigation automation, which is a safer and more realistic FYP boundary.

## 19. Why didn’t you implement harvest prediction?

Harvest prediction would require a broader agronomic modeling layer involving plant type, age, growth stage, and environmental trends over time. That was identified as a possible extension, but it was not required to deliver the core multimodal monitoring and diagnosis platform.

## 20. What makes this project different from a normal dashboard?

This project goes beyond a normal dashboard because it does not only display stored values. It interprets readings, analyzes images, fuses diagnostic evidence, generates recommendations, creates alerts, and preserves plant-level history as a longitudinal medical record. The result is a decision-support workflow rather than a passive data panel.

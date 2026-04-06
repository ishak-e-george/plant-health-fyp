# AI Upgrade Specification

## Purpose

This document locks the planned AI upgrade direction for Smart Doctor before implementation begins. The goal is to strengthen the project with one real dataset-driven image intelligence component while preserving the current multimodal monitoring and diagnosis architecture.

## Step 1 Decision Summary

- Main AI task: plant disease and stress recognition from leaf or plant images
- Dataset basis: PlantVillage-style plant disease dataset
- Inference runtime: Node.js backend
- Model format: ONNX
- Sensor diagnosis: keep the current rule-based engine
- HSV image analysis: keep as supporting evidence and fallback logic
- Fusion: combine sensor diagnosis, model-based image diagnosis, and supporting visual cues
- Project identity: multimodal plant monitoring and decision-support system

## Why Disease And Stress Recognition Was Chosen

Plant disease or stress recognition was selected instead of plant species recognition because it aligns more directly with the current diagnosis workflow. The project already performs sensor-based diagnosis and health fusion, so an image model that also contributes diagnostic evidence strengthens the multimodal contribution much more than species recognition alone.

This choice also improves academic positioning because the final system can be described as integrating heterogeneous plant-health evidence into one unified plant state rather than merely identifying plant categories.

## Dataset Direction

The planned dataset basis is PlantVillage-style plant disease data. This decision provides a recognizable benchmark basis for the image intelligence layer and supports the use of pretrained lightweight classifiers.

The dataset is intended to support model training or model selection. It is not intended to be exposed as a user-facing dataset API inside the application.

## Inference Architecture

The image model should run inside the existing Node.js backend rather than in a separate Python inference service. The preferred deployment format is ONNX so that inference can be integrated directly into the current Express application with minimal architectural disruption.

This choice is intended to:

- preserve the current backend-centered system design
- avoid introducing a second service unless necessary
- keep deployment and demo flow simpler
- allow model inference to be inserted into the existing `/api/diagnoses/image` flow

## Role Of Existing Logic

### Sensor Diagnosis

The current rule-based sensor diagnosis engine remains part of the core system. It already provides explainable findings for moisture, pH, EC, NPK, and temperature-related conditions and should remain the sensor interpretation layer of the final platform.

### HSV Image Analysis

The current HSV-based image analysis should no longer be treated as the main image intelligence layer once the model is integrated. Instead, it should serve as:

- supporting evidence for explanation
- a useful visual cue such as yellowing estimation
- a fallback path if the model is unavailable or fails

This preserves interpretability while improving the technical strength of the image diagnosis pipeline.

## Planned Output Of The New Image Diagnosis Layer

The upgraded image diagnosis flow should return more than a heuristic issue label. The intended output includes:

- model-predicted diagnosis label
- confidence score
- optional ranked predictions
- model source metadata
- HSV yellowing or stress support values
- explanation notes
- recommendation text

This allows the image diagnosis result to contribute stronger evidence into the fusion layer and to be displayed more credibly in the frontend.

## Fusion Direction

The fusion layer should continue producing:

- final health score
- severity classification
- likely cause
- summary
- confidence
- next action

After the AI upgrade, these outputs should be influenced by:

- sensor diagnosis output
- dataset-driven image model output
- HSV-based supporting evidence
- recent plant context and readings

## Scope Boundaries

The following items are not part of this specific AI upgrade step and should not be treated as required for immediate implementation:

- autonomous watering control
- full harvest prediction model
- full mobile application
- custom weather forecasting model
- training a model from scratch

These may remain future work or later optional enhancements.

## Final Positioning Statement

After this upgrade, Smart Doctor should be positioned as:

Smart Doctor is a multimodal plant monitoring and decision-support system that combines rule-based sensor diagnosis with dataset-driven image diagnosis and fused health assessment.

import '../../../core/api/diagnosis_api.dart';
import '../../../core/api/plants_api.dart';
import '../../../core/models/diagnosis_result.dart';
import '../../../core/models/plant_summary.dart';
import 'dart:typed_data';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

class DiagnosisPage extends StatefulWidget {
  const DiagnosisPage({super.key});

  static const routeName = '/diagnosis';

  @override
  State<DiagnosisPage> createState() => _DiagnosisPageState();
}

class _DiagnosisPageState extends State<DiagnosisPage> {
  final PlantsApi _plantsApi = const PlantsApi();
  final DiagnosisApi _diagnosisApi = const DiagnosisApi();
  final ImagePicker _imagePicker = ImagePicker();

  late Future<List<PlantSummary>> _plantsFuture;
  String _selectedPlantId = '';
  Uint8List? _selectedImageBytes;
  String? _selectedImageName;
  DiagnosisResult? _latestResult;
  String? _message;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _plantsFuture = _loadPlants();
  }

  Future<List<PlantSummary>> _loadPlants() async {
    final plants = await _plantsApi.fetchPlants();

    if (_selectedPlantId.isEmpty && plants.isNotEmpty) {
      _selectedPlantId = plants.first.id;
    }

    return plants;
  }

  Future<void> _refreshPlants() async {
    final future = _loadPlants();

    setState(() {
      _plantsFuture = future;
    });

    await future;
  }

  Future<void> _pickImage() async {
    final selectedFile = await _imagePicker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 90,
    );

    if (selectedFile == null) {
      return;
    }

    final bytes = await selectedFile.readAsBytes();

    if (!mounted) {
      return;
    }

    setState(() {
      _selectedImageBytes = bytes;
      _selectedImageName = selectedFile.name;
      _message = null;
    });
  }

  Future<void> _runDiagnosis() async {
    if (_selectedPlantId.isEmpty || _selectedImageBytes == null) {
      setState(() {
        _message = 'Select a plant and choose an image before analysis.';
      });
      return;
    }

    setState(() {
      _isSubmitting = true;
      _message = null;
    });

    try {
      final result = await _diagnosisApi.uploadAndDiagnose(
        plantId: _selectedPlantId,
        fileName: _selectedImageName ?? 'plant-image.jpg',
        imageBytes: _selectedImageBytes!,
      );

      if (!mounted) {
        return;
      }

      setState(() {
        _latestResult = result;
        _message = 'Image uploaded, analyzed, and fused with the latest plant state.';
      });
    } catch (error) {
      if (!mounted) {
        return;
      }

      setState(() {
        _message = error.toString();
      });
    } finally {
      if (mounted) {
        setState(() {
          _isSubmitting = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Diagnosis'),
      ),
      body: SafeArea(
        child: FutureBuilder<List<PlantSummary>>(
          future: _plantsFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }

            if (snapshot.hasError) {
              return _DiagnosisStatePanel(
                title: 'Could not load plants',
                description: snapshot.error.toString(),
                actionLabel: 'Try again',
                onPressed: _refreshPlants,
              );
            }

            final plants = snapshot.data ?? const <PlantSummary>[];

            if (plants.isEmpty) {
              return _DiagnosisStatePanel(
                title: 'No plants available',
                description:
                    'Create plant records in the main system before using mobile image diagnosis.',
                actionLabel: 'Refresh',
                onPressed: _refreshPlants,
              );
            }

            if (!plants.any((plant) => plant.id == _selectedPlantId)) {
              _selectedPlantId = plants.first.id;
            }

            return RefreshIndicator(
              onRefresh: _refreshPlants,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Run image diagnosis',
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          const SizedBox(height: 12),
                          DropdownButtonFormField<String>(
                            initialValue: _selectedPlantId,
                            items: plants
                                .map(
                                  (plant) => DropdownMenuItem<String>(
                                    value: plant.id,
                                    child: Text(plant.name),
                                  ),
                                )
                                .toList(),
                            decoration: const InputDecoration(
                              labelText: 'Plant',
                              border: OutlineInputBorder(),
                            ),
                            onChanged: _isSubmitting
                                ? null
                                : (value) {
                                    if (value == null) {
                                      return;
                                    }

                                    setState(() {
                                      _selectedPlantId = value;
                                    });
                                  },
                          ),
                          const SizedBox(height: 16),
                          OutlinedButton.icon(
                            onPressed: _isSubmitting ? null : _pickImage,
                            icon: const Icon(Icons.image_outlined),
                            label: Text(
                              _selectedImageName == null
                                  ? 'Choose image'
                                  : _selectedImageName!,
                            ),
                          ),
                          if (_selectedImageBytes != null) ...[
                            const SizedBox(height: 16),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(16),
                              child: Image.memory(
                                _selectedImageBytes!,
                                height: 220,
                                width: double.infinity,
                                fit: BoxFit.cover,
                                gaplessPlayback: true,
                              ),
                            ),
                          ],
                          if (_message != null) ...[
                            const SizedBox(height: 16),
                            Text(
                              _message!,
                              style: TextStyle(
                                color: _message!.toLowerCase().contains('failed') ||
                                        _message!.toLowerCase().contains('error')
                                    ? Theme.of(context).colorScheme.error
                                    : Theme.of(context).colorScheme.primary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                          const SizedBox(height: 20),
                          FilledButton.icon(
                            onPressed: _isSubmitting ? null : _runDiagnosis,
                            icon: _isSubmitting
                                ? const SizedBox(
                                    width: 18,
                                    height: 18,
                                    child: CircularProgressIndicator(strokeWidth: 2),
                                  )
                                : const Icon(Icons.biotech_outlined),
                            label: Text(
                              _isSubmitting ? 'Analyzing...' : 'Analyze plant',
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  if (_latestResult != null)
                    _DiagnosisResultCard(result: _latestResult!),
                  if (_latestResult == null)
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Latest result',
                              style: Theme.of(context).textTheme.titleLarge,
                            ),
                            const SizedBox(height: 12),
                            const Text(
                              'Upload a plant image to run diagnosis and show the latest result here.',
                            ),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _DiagnosisResultCard extends StatelessWidget {
  const _DiagnosisResultCard({required this.result});

  final DiagnosisResult result;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Latest result',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            Text(
              result.label,
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _ResultChip(label: result.source),
                _ResultChip(label: result.confidenceLabel),
              ],
            ),
            const SizedBox(height: 16),
            Text(result.summary),
            if ((result.visualNotes ?? '').isNotEmpty) ...[
              const SizedBox(height: 12),
              Text(
                result.visualNotes!,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: const Color(0xFF5F6E57),
                    ),
              ),
            ],
            const SizedBox(height: 16),
            Text(
              'Next action',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Text(result.nextAction),
          ],
        ),
      ),
    );
  }
}

class _ResultChip extends StatelessWidget {
  const _ResultChip({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: const Color(0xFFDDE7D3),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Color(0xFF49623C),
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class _DiagnosisStatePanel extends StatelessWidget {
  const _DiagnosisStatePanel({
    required this.title,
    required this.description,
    required this.actionLabel,
    required this.onPressed,
  });

  final String title;
  final String description;
  final String actionLabel;
  final Future<void> Function() onPressed;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 420),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: Theme.of(context).textTheme.headlineSmall),
                  const SizedBox(height: 12),
                  Text(description),
                  const SizedBox(height: 20),
                  FilledButton(
                    onPressed: () async {
                      await onPressed();
                    },
                    child: Text(actionLabel),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

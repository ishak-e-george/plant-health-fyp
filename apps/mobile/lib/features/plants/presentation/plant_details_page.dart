import '../../../core/api/plant_details_api.dart';
import '../../../core/models/plant_detail.dart';
import 'package:flutter/material.dart';

class PlantDetailsPage extends StatefulWidget {
  const PlantDetailsPage({super.key, required this.plantId});

  static const routeName = '/plant-details';

  final String plantId;

  @override
  State<PlantDetailsPage> createState() => _PlantDetailsPageState();
}

class _PlantDetailsPageState extends State<PlantDetailsPage> {
  final PlantDetailsApi _plantDetailsApi = const PlantDetailsApi();
  late Future<PlantDetail> _plantFuture;

  @override
  void initState() {
    super.initState();
    _plantFuture = _plantDetailsApi.fetchPlantDetail(widget.plantId);
  }

  Future<void> _refresh() async {
    final future = _plantDetailsApi.fetchPlantDetail(widget.plantId);

    setState(() {
      _plantFuture = future;
    });

    await future;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Plant details')),
      body: SafeArea(
        child: FutureBuilder<PlantDetail>(
          future: _plantFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }

            if (snapshot.hasError) {
              return _PlantDetailsStatePanel(
                title: 'Could not load plant details',
                description: snapshot.error.toString(),
                actionLabel: 'Try again',
                onPressed: _refresh,
              );
            }

            final plant = snapshot.data;

            if (plant == null) {
              return _PlantDetailsStatePanel(
                title: 'No plant data',
                description: 'The backend returned an empty plant record.',
                actionLabel: 'Refresh',
                onPressed: _refresh,
              );
            }

            return RefreshIndicator(
              onRefresh: _refresh,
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
                            plant.name,
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          if (plant.variety.isNotEmpty) ...[
                            const SizedBox(height: 6),
                            Text(plant.variety),
                          ],
                          const SizedBox(height: 12),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              _StatusBadge(status: plant.status),
                              _InfoChip(label: 'Health', value: '${plant.healthScore}%'),
                              _InfoChip(label: 'Location', value: plant.location),
                            ],
                          ),
                          const SizedBox(height: 16),
                          Text(plant.summary),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Current environment',
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          const SizedBox(height: 12),
                          ...plant.metrics.entries.map(
                            (entry) => Padding(
                              padding: const EdgeInsets.symmetric(vertical: 4),
                              child: Row(
                                children: [
                                  Expanded(child: Text(entry.key)),
                                  Text(
                                    entry.value,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Recommended care',
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          const SizedBox(height: 12),
                          ...plant.careTips.map(
                            (tip) => Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: Text('• $tip'),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Explanation',
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          const SizedBox(height: 12),
                          Text(plant.explanation.whatHappened),
                          const SizedBox(height: 8),
                          Text(plant.explanation.likelyReason),
                          const SizedBox(height: 8),
                          Text(plant.explanation.confidenceNote),
                          if (plant.explanation.evidence.isNotEmpty) ...[
                            const SizedBox(height: 12),
                            const Text(
                              'Evidence',
                              style: TextStyle(fontWeight: FontWeight.w600),
                            ),
                            const SizedBox(height: 8),
                            ...plant.explanation.evidence.map(
                              (item) => Padding(
                                padding: const EdgeInsets.only(bottom: 6),
                                child: Text('• $item'),
                              ),
                            ),
                          ],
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

class _StatusBadge extends StatelessWidget {
  const _StatusBadge({required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    final normalized = status.toLowerCase();
    final isHealthy = normalized.contains('healthy');

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: isHealthy ? const Color(0xFFDDE7D3) : const Color(0xFFF2DEC5),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        status,
        style: TextStyle(
          color: isHealthy ? const Color(0xFF49623C) : const Color(0xFF8A5A2B),
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class _InfoChip extends StatelessWidget {
  const _InfoChip({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFE6DDCB)),
      ),
      child: Text('$label: $value'),
    );
  }
}

class _PlantDetailsStatePanel extends StatelessWidget {
  const _PlantDetailsStatePanel({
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

import '../../../core/api/plants_api.dart';
import '../../../core/models/plant_summary.dart';
import 'plant_details_page.dart';
import 'package:flutter/material.dart';

class PlantListPage extends StatefulWidget {
  const PlantListPage({super.key});

  static const routeName = '/plants';

  @override
  State<PlantListPage> createState() => _PlantListPageState();
}

class _PlantListPageState extends State<PlantListPage> {
  final PlantsApi _plantsApi = const PlantsApi();
  late Future<List<PlantSummary>> _plantsFuture;

  @override
  void initState() {
    super.initState();
    _plantsFuture = _plantsApi.fetchPlants();
  }

  Future<void> _refreshPlants() async {
    final future = _plantsApi.fetchPlants();

    setState(() {
      _plantsFuture = future;
    });

    await future;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Plants'),
      ),
      body: SafeArea(
        child: FutureBuilder<List<PlantSummary>>(
          future: _plantsFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }

            if (snapshot.hasError) {
              return _PlantListStatePanel(
                title: 'Could not load plants',
                description: snapshot.error.toString(),
                actionLabel: 'Try again',
                onPressed: () async {
                  setState(() {
                    _plantsFuture = _plantsApi.fetchPlants();
                  });

                  await _plantsFuture;
                },
              );
            }

            final plants = snapshot.data ?? const <PlantSummary>[];

            if (plants.isEmpty) {
              return _PlantListStatePanel(
                title: 'No plants yet',
                description:
                    'Create plant records from the main system to start using the mobile app.',
                actionLabel: 'Refresh',
                onPressed: _refreshPlants,
              );
            }

            return RefreshIndicator(
              onRefresh: _refreshPlants,
              child: ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: plants.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final plant = plants[index];

                  return Card(
                    child: ListTile(
                      contentPadding: const EdgeInsets.all(16),
                      title: Text(plant.name),
                      subtitle: Padding(
                        padding: const EdgeInsets.only(top: 8),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(plant.location),
                            const SizedBox(height: 4),
                            Text('Moisture: ${plant.moisture}'),
                            Text('Health score: ${plant.healthScore}%'),
                            Text('Last diagnosis: ${plant.lastDiagnosis}'),
                            Text('Updated: ${plant.lastUpdated}'),
                          ],
                        ),
                      ),
                      trailing: _StatusChip(status: plant.status),
                      onTap: () => Navigator.of(context).pushNamed(
                        PlantDetailsPage.routeName,
                        arguments: plant.id,
                      ),
                    ),
                  );
                },
              ),
            );
          },
        ),
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  const _StatusChip({required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    final normalized = status.toLowerCase();
    final backgroundColor = normalized.contains('healthy')
        ? const Color(0xFFDDE7D3)
        : const Color(0xFFF2DEC5);
    final foregroundColor = normalized.contains('healthy')
        ? const Color(0xFF49623C)
        : const Color(0xFF8A5A2B);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        status,
        style: TextStyle(
          color: foregroundColor,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class _PlantListStatePanel extends StatelessWidget {
  const _PlantListStatePanel({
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

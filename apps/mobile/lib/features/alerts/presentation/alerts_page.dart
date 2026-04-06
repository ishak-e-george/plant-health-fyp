import '../../../core/api/alerts_api.dart';
import '../../../core/models/alert_item.dart';
import 'package:flutter/material.dart';

class AlertsPage extends StatefulWidget {
  const AlertsPage({super.key});

  static const routeName = '/alerts';

  @override
  State<AlertsPage> createState() => _AlertsPageState();
}

class _AlertsPageState extends State<AlertsPage> {
  final AlertsApi _alertsApi = const AlertsApi();
  late Future<List<AlertItem>> _alertsFuture;

  @override
  void initState() {
    super.initState();
    _alertsFuture = _alertsApi.fetchAlerts();
  }

  Future<void> _refresh() async {
    final future = _alertsApi.fetchAlerts();

    setState(() {
      _alertsFuture = future;
    });

    await future;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Alerts'),
      ),
      body: SafeArea(
        child: FutureBuilder<List<AlertItem>>(
          future: _alertsFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }

            if (snapshot.hasError) {
              return _AlertsStatePanel(
                title: 'Could not load alerts',
                description: snapshot.error.toString(),
                actionLabel: 'Try again',
                onPressed: _refresh,
              );
            }

            final alerts = snapshot.data ?? const <AlertItem>[];

            if (alerts.isEmpty) {
              return _AlertsStatePanel(
                title: 'No unread alerts',
                description:
                    'The backend does not currently report any unread warning or critical items.',
                actionLabel: 'Refresh',
                onPressed: _refresh,
              );
            }

            return RefreshIndicator(
              onRefresh: _refresh,
              child: ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: alerts.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final alert = alerts[index];

                  return Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Text(
                                  alert.title,
                                  style: Theme.of(context).textTheme.titleMedium,
                                ),
                              ),
                              _SeverityChip(severity: alert.severity),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Text(alert.message),
                        ],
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

class _SeverityChip extends StatelessWidget {
  const _SeverityChip({required this.severity});

  final String severity;

  @override
  Widget build(BuildContext context) {
    final normalized = severity.toLowerCase();
    final isSafe = normalized.contains('healthy');

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: isSafe ? const Color(0xFFDDE7D3) : const Color(0xFFF2DEC5),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        severity,
        style: TextStyle(
          color: isSafe ? const Color(0xFF49623C) : const Color(0xFF8A5A2B),
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class _AlertsStatePanel extends StatelessWidget {
  const _AlertsStatePanel({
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

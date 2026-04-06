import '../../core/config/app_config.dart';
import '../../features/alerts/presentation/alerts_page.dart';
import '../../features/diagnosis/presentation/diagnosis_page.dart';
import '../../features/plants/presentation/plant_list_page.dart';
import 'package:flutter/material.dart';

class MobileShell extends StatelessWidget {
  const MobileShell({super.key});

  @override
  Widget build(BuildContext context) {
    final cards = <_ShellCardData>[
      const _ShellCardData(
        title: 'Plant list',
        subtitle: 'Browse monitored plants and open mobile plant records.',
        routeName: PlantListPage.routeName,
      ),
      const _ShellCardData(
        title: 'Alerts',
        subtitle: 'Review warning and critical issues from the backend.',
        routeName: AlertsPage.routeName,
      ),
      const _ShellCardData(
        title: 'Diagnosis',
        subtitle: 'Upload an image and view diagnosis results.',
        routeName: DiagnosisPage.routeName,
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppConfig.appName),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Mobile MVP',
                style: Theme.of(context).textTheme.labelLarge,
              ),
              const SizedBox(height: 8),
              Text(
                'Thin Flutter client for the existing Smart Doctor backend.',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 8),
              Text(
                'API base URL: ${AppConfig.apiBaseUrl}',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 24),
              Expanded(
                child: ListView.separated(
                  itemCount: cards.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final card = cards[index];

                    return Card(
                      child: ListTile(
                        title: Text(card.title),
                        subtitle: Text(card.subtitle),
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => Navigator.of(context).pushNamed(card.routeName),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ShellCardData {
  const _ShellCardData({
    required this.title,
    required this.subtitle,
    required this.routeName,
  });

  final String title;
  final String subtitle;
  final String routeName;
}

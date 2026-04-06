import '../../../shared/widgets/placeholder_panel.dart';
import 'package:flutter/material.dart';

class AlertsPage extends StatelessWidget {
  const AlertsPage({super.key});

  static const routeName = '/alerts';

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: SafeArea(
        child: PlaceholderPanel(
          title: 'Alerts',
          description:
              'This screen will list plant alerts from the existing backend so the user can review warning and critical states on mobile.',
        ),
      ),
    );
  }
}

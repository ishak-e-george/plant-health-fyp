import '../../../shared/widgets/placeholder_panel.dart';
import 'package:flutter/material.dart';

class PlantListPage extends StatelessWidget {
  const PlantListPage({super.key});

  static const routeName = '/plants';

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: SafeArea(
        child: PlaceholderPanel(
          title: 'Plant list',
          description:
              'This screen will load plant records from the existing backend and act as the main mobile entry point.',
        ),
      ),
    );
  }
}

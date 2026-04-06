import '../../../shared/widgets/placeholder_panel.dart';
import 'package:flutter/material.dart';

class PlantDetailsPage extends StatelessWidget {
  const PlantDetailsPage({super.key, required this.plantId});

  static const routeName = '/plant-details';

  final String plantId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Plant details')),
      body: SafeArea(
        child: PlaceholderPanel(
          title: 'Plant details',
          description:
              'This screen will show the mobile plant medical record for plant ID: $plantId',
        ),
      ),
    );
  }
}

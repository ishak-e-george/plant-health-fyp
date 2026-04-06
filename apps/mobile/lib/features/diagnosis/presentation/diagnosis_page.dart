import '../../../shared/widgets/placeholder_panel.dart';
import 'package:flutter/material.dart';

class DiagnosisPage extends StatelessWidget {
  const DiagnosisPage({super.key});

  static const routeName = '/diagnosis';

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: SafeArea(
        child: PlaceholderPanel(
          title: 'Diagnosis',
          description:
              'This screen will support image upload and show diagnosis or fusion results using the same backend endpoints as the web app.',
        ),
      ),
    );
  }
}

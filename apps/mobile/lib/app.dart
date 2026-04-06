import 'features/alerts/presentation/alerts_page.dart';
import 'features/diagnosis/presentation/diagnosis_page.dart';
import 'features/plants/presentation/plant_details_page.dart';
import 'features/plants/presentation/plant_list_page.dart';
import 'shared/widgets/mobile_shell.dart';
import 'package:flutter/material.dart';

class SmartDoctorMobileApp extends StatelessWidget {
  const SmartDoctorMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ThemeData(
      colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFF5E7D4E),
        brightness: Brightness.light,
      ),
      scaffoldBackgroundColor: const Color(0xFFF5F3EA),
      useMaterial3: true,
    );

    return MaterialApp(
      title: 'Smart Doctor Mobile',
      debugShowCheckedModeBanner: false,
      theme: theme,
      routes: {
        '/': (_) => const MobileShell(),
        PlantListPage.routeName: (_) => const PlantListPage(),
        AlertsPage.routeName: (_) => const AlertsPage(),
        DiagnosisPage.routeName: (_) => const DiagnosisPage(),
      },
      onGenerateRoute: (settings) {
        if (settings.name == PlantDetailsPage.routeName) {
          final plantId = settings.arguments as String?;

          return MaterialPageRoute<void>(
            builder: (_) => PlantDetailsPage(plantId: plantId ?? ''),
          );
        }

        return null;
      },
    );
  }
}

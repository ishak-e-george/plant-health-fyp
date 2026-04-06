import '../config/app_config.dart';
import '../models/plant_summary.dart';
import 'dart:convert';

import 'package:http/http.dart' as http;

class PlantsApi {
  const PlantsApi();

  Future<List<PlantSummary>> fetchPlants() async {
    final response = await http.get(Uri.parse('${AppConfig.apiBaseUrl}/plants'));
    final payload = jsonDecode(response.body);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      String message = 'Failed to load plants.';

      if (payload is Map<String, dynamic>) {
        final errorPayload = payload['error'];

        if (errorPayload is Map<String, dynamic>) {
          message = errorPayload['message'] as String? ?? message;
        } else {
          message = payload['message'] as String? ?? message;
        }
      }

      throw PlantsApiException(message);
    }

    if (payload is! List) {
      throw const PlantsApiException('Unexpected response while loading plants.');
    }

    return payload
        .whereType<Map>()
        .map((item) => PlantSummary.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }
}

class PlantsApiException implements Exception {
  const PlantsApiException(this.message);

  final String message;

  @override
  String toString() => message;
}

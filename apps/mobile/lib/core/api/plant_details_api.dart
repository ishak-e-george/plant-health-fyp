import '../config/app_config.dart';
import '../models/plant_detail.dart';
import 'dart:convert';

import 'package:http/http.dart' as http;

class PlantDetailsApi {
  const PlantDetailsApi();

  Future<PlantDetail> fetchPlantDetail(String plantId) async {
    final response =
        await http.get(Uri.parse('${AppConfig.apiBaseUrl}/plants/$plantId'));
    final payload = jsonDecode(response.body);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      String message = 'Failed to load plant details.';

      if (payload is Map<String, dynamic>) {
        final errorPayload = payload['error'];

        if (errorPayload is Map<String, dynamic>) {
          message = errorPayload['message'] as String? ?? message;
        } else {
          message = payload['message'] as String? ?? message;
        }
      }

      throw PlantDetailsApiException(message);
    }

    if (payload is! Map<String, dynamic>) {
      throw const PlantDetailsApiException(
        'Unexpected response while loading plant details.',
      );
    }

    return PlantDetail.fromJson(payload);
  }
}

class PlantDetailsApiException implements Exception {
  const PlantDetailsApiException(this.message);

  final String message;

  @override
  String toString() => message;
}

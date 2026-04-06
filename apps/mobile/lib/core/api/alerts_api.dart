import '../config/app_config.dart';
import '../models/alert_item.dart';
import 'dart:convert';

import 'package:http/http.dart' as http;

class AlertsApi {
  const AlertsApi();

  Future<List<AlertItem>> fetchAlerts() async {
    final response = await http.get(Uri.parse('${AppConfig.apiBaseUrl}/dashboard'));
    final payload = jsonDecode(response.body);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      String message = 'Failed to load alerts.';

      if (payload is Map<String, dynamic>) {
        final errorPayload = payload['error'];

        if (errorPayload is Map<String, dynamic>) {
          message = errorPayload['message'] as String? ?? message;
        } else {
          message = payload['message'] as String? ?? message;
        }
      }

      throw AlertsApiException(message);
    }

    if (payload is! Map<String, dynamic>) {
      throw const AlertsApiException(
        'Unexpected response while loading alerts.',
      );
    }

    final rawAlerts = payload['alerts'];

    if (rawAlerts is! List) {
      return const <AlertItem>[];
    }

    return rawAlerts
        .whereType<Map>()
        .map((item) => AlertItem.fromDashboardJson(Map<String, dynamic>.from(item)))
        .toList();
  }
}

class AlertsApiException implements Exception {
  const AlertsApiException(this.message);

  final String message;

  @override
  String toString() => message;
}

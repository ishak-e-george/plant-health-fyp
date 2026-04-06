import '../config/app_config.dart';
import '../models/diagnosis_result.dart';
import 'dart:convert';
import 'dart:typed_data';

import 'package:http/http.dart' as http;

class DiagnosisApi {
  const DiagnosisApi();

  Future<DiagnosisResult> uploadAndDiagnose({
    required String plantId,
    required String fileName,
    required Uint8List imageBytes,
  }) async {
    final uploadRequest = http.MultipartRequest(
      'POST',
      Uri.parse('${AppConfig.apiBaseUrl}/plants/$plantId/images'),
    )
      ..fields['sourceType'] = 'manual_upload'
      ..files.add(
        http.MultipartFile.fromBytes(
          'image',
          imageBytes,
          filename: fileName,
        ),
      );

    final uploadResponse = await http.Response.fromStream(await uploadRequest.send());
    final uploadPayload = jsonDecode(uploadResponse.body);

    if (uploadResponse.statusCode < 200 || uploadResponse.statusCode >= 300) {
      throw DiagnosisApiException(
        _extractMessage(uploadPayload, 'Image upload failed.'),
      );
    }

    if (uploadPayload is! Map<String, dynamic>) {
      throw const DiagnosisApiException('Unexpected upload response.');
    }

    final imageId = uploadPayload['id'] as String?;

    if (imageId == null || imageId.isEmpty) {
      throw const DiagnosisApiException('Uploaded image id was missing.');
    }

    final imageDiagnosisResponse = await http.post(
      Uri.parse('${AppConfig.apiBaseUrl}/diagnoses/image'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'plantId': plantId,
        'imageId': imageId,
      }),
    );
    final imageDiagnosisPayload = jsonDecode(imageDiagnosisResponse.body);

    if (imageDiagnosisResponse.statusCode < 200 ||
        imageDiagnosisResponse.statusCode >= 300) {
      throw DiagnosisApiException(
        _extractMessage(imageDiagnosisPayload, 'Image diagnosis failed.'),
      );
    }

    if (imageDiagnosisPayload is! Map<String, dynamic>) {
      throw const DiagnosisApiException('Unexpected image diagnosis response.');
    }

    final imageResult = DiagnosisResult.fromImageJson(imageDiagnosisPayload);

    final fusionResponse = await http.post(
      Uri.parse('${AppConfig.apiBaseUrl}/diagnoses/fuse'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'plantId': plantId}),
    );

    if (fusionResponse.statusCode < 200 || fusionResponse.statusCode >= 300) {
      return imageResult;
    }

    final fusionPayload = jsonDecode(fusionResponse.body);

    if (fusionPayload is! Map<String, dynamic>) {
      return imageResult;
    }

    return DiagnosisResult.fromFusionJson(fusionPayload);
  }

  String _extractMessage(dynamic payload, String fallback) {
    if (payload is Map<String, dynamic>) {
      final errorPayload = payload['error'];

      if (errorPayload is Map<String, dynamic>) {
        return errorPayload['message'] as String? ?? fallback;
      }

      return payload['message'] as String? ?? fallback;
    }

    return fallback;
  }
}

class DiagnosisApiException implements Exception {
  const DiagnosisApiException(this.message);

  final String message;

  @override
  String toString() => message;
}

class DiagnosisResult {
  const DiagnosisResult({
    required this.id,
    required this.label,
    required this.source,
    required this.summary,
    required this.confidenceLabel,
    required this.nextAction,
    this.visualNotes,
  });

  final String id;
  final String label;
  final String source;
  final String summary;
  final String confidenceLabel;
  final String nextAction;
  final String? visualNotes;

  factory DiagnosisResult.fromImageJson(Map<String, dynamic> json) {
    final confidence = (json['confidence'] as num?)?.toDouble();
    final visualNotes = json['visualNotes'] as String?;

    return DiagnosisResult(
      id: json['id'] as String? ?? '',
      label: json['issueLabel'] as String? ?? 'Image finding',
      source: 'Image diagnosis',
      summary: visualNotes?.isNotEmpty == true
          ? visualNotes!
          : 'Image-based diagnosis completed for the selected plant.',
      confidenceLabel: confidence == null
          ? 'Confidence unavailable'
          : '${(confidence * 100).round()}% confidence',
      nextAction: json['recommendation'] as String? ??
          'Review the uploaded image and compare it with the latest plant readings.',
      visualNotes: visualNotes,
    );
  }

  factory DiagnosisResult.fromFusionJson(Map<String, dynamic> json) {
    final confidence = (json['confidence'] as num?)?.toDouble();

    return DiagnosisResult(
      id: json['id'] as String? ?? '',
      label: json['likelyCause'] as String? ?? 'Fused diagnosis',
      source: 'Fused diagnosis',
      summary: json['finalSummary'] as String? ??
          'The latest image result has been fused with the current plant state.',
      confidenceLabel: confidence == null
          ? 'Confidence unavailable'
          : '${(confidence * 100).round()}% confidence',
      nextAction: json['nextAction'] as String? ??
          'Review the fused result and continue monitoring the plant.',
      visualNotes: null,
    );
  }
}

class DiagnosisResult {
  const DiagnosisResult({
    required this.label,
    required this.confidenceLabel,
    required this.nextAction,
  });

  final String label;
  final String confidenceLabel;
  final String nextAction;
}

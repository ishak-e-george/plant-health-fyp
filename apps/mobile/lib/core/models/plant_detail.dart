class PlantDetail {
  const PlantDetail({
    required this.id,
    required this.name,
    required this.variety,
    required this.status,
    required this.summary,
    required this.location,
    required this.healthScore,
    required this.metrics,
    required this.careTips,
    required this.explanation,
  });

  final String id;
  final String name;
  final String variety;
  final String status;
  final String summary;
  final String location;
  final int healthScore;
  final Map<String, String> metrics;
  final List<String> careTips;
  final PlantExplanation explanation;

  factory PlantDetail.fromJson(Map<String, dynamic> json) {
    final rawMetrics = json['metrics'];
    final metrics = <String, String>{};

    if (rawMetrics is Map<String, dynamic>) {
      for (final entry in rawMetrics.entries) {
        metrics[entry.key] = entry.value?.toString() ?? '--';
      }
    }

    return PlantDetail(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? 'Unknown plant',
      variety: json['variety'] as String? ?? '',
      status: json['status'] as String? ?? 'Pending',
      summary: json['summary'] as String? ?? 'No summary available.',
      location: json['location'] as String? ?? 'Location not set',
      healthScore: (json['healthScore'] as num?)?.round() ?? 0,
      metrics: metrics,
      careTips: ((json['careTips'] as List?) ?? const [])
          .map((item) => item.toString())
          .toList(),
      explanation: PlantExplanation.fromJson(
        Map<String, dynamic>.from(
          (json['explanation'] as Map?) ?? const <String, dynamic>{},
        ),
      ),
    );
  }
}

class PlantExplanation {
  const PlantExplanation({
    required this.whatHappened,
    required this.likelyReason,
    required this.evidence,
    required this.recommendedActions,
    required this.confidenceNote,
  });

  final String whatHappened;
  final String likelyReason;
  final List<String> evidence;
  final List<String> recommendedActions;
  final String confidenceNote;

  factory PlantExplanation.fromJson(Map<String, dynamic> json) {
    return PlantExplanation(
      whatHappened: json['whatHappened'] as String? ?? '',
      likelyReason: json['likelyReason'] as String? ?? '',
      evidence: ((json['evidence'] as List?) ?? const [])
          .map((item) => item.toString())
          .toList(),
      recommendedActions: ((json['recommendedActions'] as List?) ?? const [])
          .map((item) => item.toString())
          .toList(),
      confidenceNote: json['confidenceNote'] as String? ?? '',
    );
  }
}

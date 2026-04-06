class PlantSummary {
  const PlantSummary({
    required this.id,
    required this.name,
    required this.status,
    required this.moisture,
    required this.location,
    required this.lastUpdated,
    required this.healthScore,
    required this.lastDiagnosis,
  });

  final String id;
  final String name;
  final String status;
  final String moisture;
  final String location;
  final String lastUpdated;
  final int healthScore;
  final String lastDiagnosis;

  factory PlantSummary.fromJson(Map<String, dynamic> json) {
    return PlantSummary(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? 'Unknown plant',
      status: json['status'] as String? ?? 'Pending',
      moisture: json['moisture'] as String? ?? '--',
      location: json['location'] as String? ?? 'Location not set',
      lastUpdated: json['lastUpdated'] as String? ?? 'No readings yet',
      healthScore: (json['healthScore'] as num?)?.round() ?? 0,
      lastDiagnosis: json['lastDiagnosis'] as String? ?? 'Pending',
    );
  }
}

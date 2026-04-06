class PlantDetail {
  const PlantDetail({
    required this.id,
    required this.name,
    required this.status,
    required this.summary,
    required this.location,
    required this.healthScore,
  });

  final String id;
  final String name;
  final String status;
  final String summary;
  final String location;
  final int healthScore;
}

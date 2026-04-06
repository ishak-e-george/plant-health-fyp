class AlertItem {
  const AlertItem({
    required this.id,
    required this.title,
    required this.message,
    required this.severity,
  });

  final String id;
  final String title;
  final String message;
  final String severity;

  factory AlertItem.fromDashboardJson(Map<String, dynamic> json) {
    return AlertItem(
      id: json['id'] as String? ?? '',
      title: json['plant'] as String? ?? 'Plant',
      message: json['detail'] as String? ?? 'No alert details available.',
      severity: json['status'] as String? ?? 'warning',
    );
  }
}

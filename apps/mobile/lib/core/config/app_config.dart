class AppConfig {
  static const String appName = 'Smart Doctor Mobile';

  // Use 10.0.2.2 for Android emulator, localhost for desktop/web testing,
  // or replace with the machine IP for physical-device testing.
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:4000/api',
  );
}

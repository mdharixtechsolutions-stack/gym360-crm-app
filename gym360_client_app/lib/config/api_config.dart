import 'package:flutter/foundation.dart';

class ApiConfig {
  // Live production domain for Gym360
  static const String liveBaseUrl = 'https://gym360.harixtechsolutions.com/api';
  
  // Local development fallback URLs
  static const String localAndroidEmulatorUrl = 'http://10.0.2.2:5173/api';
  static const String localWebOrIosUrl = 'http://localhost:5173/api';

  // Dynamic Base URL - defaults to live server, or configurable
  static String baseUrl = liveBaseUrl;

  static void setServerMode({bool useLive = true, String? customUrl}) {
    if (customUrl != null && customUrl.isNotEmpty) {
      baseUrl = customUrl;
    } else if (useLive) {
      baseUrl = liveBaseUrl;
    } else {
      if (kIsWeb) {
        baseUrl = localWebOrIosUrl;
      } else if (defaultTargetPlatform == TargetPlatform.android) {
        baseUrl = localAndroidEmulatorUrl;
      } else {
        baseUrl = localWebOrIosUrl;
      }
    }
  }

  // Client API Endpoints
  static String get login => '$baseUrl/client/login';
  static String get profile => '$baseUrl/client/profile';
  static String qrPass(String id) => '$baseUrl/client/qr/$id';
  static String get checkIn => '$baseUrl/client/checkin';
  static String get attendance => '$baseUrl/client/attendance';
  static String get workout => '$baseUrl/client/workout';
  static String get diet => '$baseUrl/client/diet';
  static String get invoices => '$baseUrl/client/invoices';
  static String get trainer => '$baseUrl/client/trainer';
  static String get store => '$baseUrl/client/store';
  static String get aiCoach => '$baseUrl/client/ai-coach';
  static String get scanMeal => '$baseUrl/client/scan-meal';
  static String get logMeal => '$baseUrl/client/log-meal';
  static String get transformation => '$baseUrl/client/transformation';
  static String get health => '$baseUrl/health';
}

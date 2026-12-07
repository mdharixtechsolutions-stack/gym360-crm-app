import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../config/api_config.dart';
import '../models/member_model.dart';
import '../models/workout_model.dart';
import '../models/diet_model.dart';
import '../models/common_models.dart';
import '../models/nutrition_models.dart';
import '../models/transformation_models.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  // Helper for headers
  Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // 1. Client Login
  Future<Map<String, dynamic>> login({
    required String phone,
    required String pin,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.login),
            headers: _headers,
            body: jsonEncode({
              'phone': phone,
              'pin': pin,
            }),
          )
          .timeout(const Duration(seconds: 12));

      final Map<String, dynamic> data = jsonDecode(response.body);
      if (response.statusCode == 200 && data['success'] == true) {
        return {
          'success': true,
          'message': data['message'],
          'member': MemberModel.fromJson(data['data']),
        };
      } else {
        return {
          'success': false,
          'message': data['message'] ?? 'Login failed. Please check your credentials.',
        };
      }
    } catch (e) {
      debugPrint('[ApiService.login] Error: $e');
      return {
        'success': false,
        'message': 'Cannot connect to Gym360 server. Please ensure you are online.',
      };
    }
  }

  // 2. Fetch Profile
  Future<MemberModel?> getProfile(String memberId, String phone) async {
    try {
      final uri = Uri.parse('${ApiConfig.profile}?id=$memberId&phone=$phone');
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return MemberModel.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getProfile] Error: $e');
    }
    return null;
  }

  // 3. Dynamic QR Pass Payload
  Future<String?> getQRPass(String memberId) async {
    try {
      final uri = Uri.parse(ApiConfig.qrPass(memberId));
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return data['data']['qrPayload'] ?? 'GYM360:$memberId';
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getQRPass] Error: $e');
    }
    return 'GYM360_PASS:$memberId';
  }

  // 4. Client Check-In
  Future<Map<String, dynamic>> checkIn(String memberId) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.checkIn),
            headers: _headers,
            body: jsonEncode({'memberId': memberId}),
          )
          .timeout(const Duration(seconds: 10));

      final data = jsonDecode(response.body);
      return {
        'success': response.statusCode == 200 || response.statusCode == 201,
        'message': data['message'] ?? 'Check-in processed',
        'action': data['action'] ?? 'CHECKED_IN',
      };
    } catch (e) {
      debugPrint('[ApiService.checkIn] Error: $e');
      return {
        'success': false,
        'message': 'Check-in failed due to network issue',
      };
    }
  }

  // 5. Attendance History
  Future<List<AttendanceRecord>> getAttendance(String memberId) async {
    try {
      final uri = Uri.parse('${ApiConfig.attendance}?memberId=$memberId');
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data']?['records'] != null) {
          final list = data['data']['records'] as List;
          return list.map((a) => AttendanceRecord.fromJson(a)).toList();
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getAttendance] Error: $e');
    }
    return [];
  }

  // 6. Workout Routine
  Future<WorkoutPlanData?> getWorkoutPlan(String memberId) async {
    try {
      final uri = Uri.parse('${ApiConfig.workout}?memberId=$memberId');
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return WorkoutPlanData.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getWorkoutPlan] Error: $e');
    }
    return null;
  }

  // 7. Diet & Nutrition Plan
  Future<DietPlanData?> getDietPlan(String memberId) async {
    try {
      final uri = Uri.parse('${ApiConfig.diet}?memberId=$memberId');
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return DietPlanData.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getDietPlan] Error: $e');
    }
    return null;
  }

  // 8. Invoices & Fees
  Future<List<InvoiceRecord>> getInvoices(String memberId) async {
    try {
      final uri = Uri.parse('${ApiConfig.invoices}?memberId=$memberId');
      final response = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data']?['invoices'] != null) {
          final list = data['data']['invoices'] as List;
          return list.map((i) => InvoiceRecord.fromJson(i)).toList();
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getInvoices] Error: $e');
    }
    return [];
  }

  // 9. Store Catalog
  Future<List<StoreItemRecord>> getStoreCatalog() async {
    try {
      final response = await http.get(Uri.parse(ApiConfig.store), headers: _headers).timeout(const Duration(seconds: 8));
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          final list = data['data'] as List;
          return list.map((i) => StoreItemRecord.fromJson(i)).toList();
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getStoreCatalog] Error: $e');
    }
    return [];
  }

  // 10. AI Coach Chat
  Future<String> askAICoach({
    required String question,
    required String goal,
    required double weight,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.aiCoach),
            headers: _headers,
            body: jsonEncode({
              'question': question,
              'goal': goal,
              'currentWeight': weight,
            }),
          )
          .timeout(const Duration(seconds: 12));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data']?['answer'] != null) {
          return data['data']['answer'];
        }
      }
    } catch (e) {
      debugPrint('[ApiService.askAICoach] Error: $e');
    }
    return 'For ${goal.isNotEmpty ? goal : "general fitness"}, maintain steady progression with compound exercises and keep your daily protein intake around ${(weight * 1.8).round()}g.';
  }

  // 11. AI Meal Kcal & Nutrition Vision Scanner
  Future<MealScanResult?> scanMeal({
    String? mealName,
    String? imageBase64,
    String? memberId,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.scanMeal),
            headers: _headers,
            body: jsonEncode({
              'mealName': mealName,
              'imageBase64': imageBase64,
              'memberId': memberId,
            }),
          )
          .timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return MealScanResult.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.scanMeal] Error: $e');
    }
    return null;
  }

  // 12. Log Meal to Daily Intake
  Future<Map<String, dynamic>> logMeal({
    required String memberId,
    required String mealTitle,
    required int calories,
    required int protein,
    required int carbs,
    required int fats,
    String portion = '1 serving',
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.logMeal),
            headers: _headers,
            body: jsonEncode({
              'memberId': memberId,
              'mealTitle': mealTitle,
              'calories': calories,
              'protein': protein,
              'carbs': carbs,
              'fats': fats,
              'portion': portion,
            }),
          )
          .timeout(const Duration(seconds: 10));

      final data = jsonDecode(response.body);
      return data;
    } catch (e) {
      debugPrint('[ApiService.logMeal] Error: $e');
      return {'success': false, 'message': 'Failed to log meal: $e'};
    }
  }

  // 13. Get Transformation Photos & Timeline
  Future<TransformationData?> getTransformation(String memberId) async {
    try {
      final response = await http
          .get(
            Uri.parse('${ApiConfig.transformation}?memberId=$memberId'),
            headers: _headers,
          )
          .timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return TransformationData.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.getTransformation] Error: $e');
    }
    return null;
  }

  // 14. Upload / Update Transformation Photo Check-in
  Future<TransformationData?> uploadTransformation({
    required String memberId,
    required String targetSlot,
    required String photoUrl,
    required double weight,
    required double bodyFat,
    String notes = '',
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(ApiConfig.transformation),
            headers: _headers,
            body: jsonEncode({
              'memberId': memberId,
              'targetSlot': targetSlot,
              'photoUrl': photoUrl,
              'weight': weight,
              'bodyFat': bodyFat,
              'notes': notes,
            }),
          )
          .timeout(const Duration(seconds: 12));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['data'] != null) {
          return TransformationData.fromJson(data['data']);
        }
      }
    } catch (e) {
      debugPrint('[ApiService.uploadTransformation] Error: $e');
    }
    return null;
  }
}

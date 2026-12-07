class MealScanIngredient {
  final String name;
  final String portion;
  final int calories;
  final int protein;
  final int carbs;
  final int fats;
  final int fiber;

  MealScanIngredient({
    required this.name,
    required this.portion,
    required this.calories,
    this.protein = 0,
    this.carbs = 0,
    this.fats = 0,
    this.fiber = 0,
  });

  factory MealScanIngredient.fromJson(Map<String, dynamic> json) {
    return MealScanIngredient(
      name: json['name'] ?? '',
      portion: json['portion'] ?? '',
      calories: json['calories'] ?? 0,
      protein: json['protein'] ?? 0,
      carbs: json['carbs'] ?? 0,
      fats: json['fats'] ?? 0,
      fiber: json['fiber'] ?? 0,
    );
  }
}

class MealScanResult {
  final String title;
  final int calories;
  final int protein;
  final int carbs;
  final int fats;
  final int fiber;
  final double rating;
  final int confidence;
  final String healthCategory;
  final String coachTip;
  final List<MealScanIngredient> ingredients;
  final String? imageUrl;
  final String? scannedAt;

  MealScanResult({
    required this.title,
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fats,
    required this.fiber,
    required this.rating,
    required this.confidence,
    required this.healthCategory,
    required this.coachTip,
    required this.ingredients,
    this.imageUrl,
    this.scannedAt,
  });

  factory MealScanResult.fromJson(Map<String, dynamic> json) {
    final ingList = (json['ingredients'] as List?)
            ?.map((i) => MealScanIngredient.fromJson(i))
            .toList() ??
        [];

    return MealScanResult(
      title: json['title'] ?? 'Scanned Meal',
      calories: json['calories'] ?? 450,
      protein: json['protein'] ?? 35,
      carbs: json['carbs'] ?? 45,
      fats: json['fats'] ?? 12,
      fiber: json['fiber'] ?? 5,
      rating: (json['rating'] ?? 9.0).toDouble(),
      confidence: json['confidence'] ?? 95,
      healthCategory: json['healthCategory'] ?? 'Balanced Nutrition',
      coachTip: json['coachTip'] ?? 'Keep hydrated and maintain high protein intake.',
      ingredients: ingList,
      imageUrl: json['imageUrl'],
      scannedAt: json['scannedAt'],
    );
  }

  MealScanResult copyWith({
    String? title,
    int? calories,
    int? protein,
    int? carbs,
    int? fats,
    int? fiber,
    double? rating,
    int? confidence,
    String? healthCategory,
    String? coachTip,
    List<MealScanIngredient>? ingredients,
    String? imageUrl,
    String? scannedAt,
  }) {
    return MealScanResult(
      title: title ?? this.title,
      calories: calories ?? this.calories,
      protein: protein ?? this.protein,
      carbs: carbs ?? this.carbs,
      fats: fats ?? this.fats,
      fiber: fiber ?? this.fiber,
      rating: rating ?? this.rating,
      confidence: confidence ?? this.confidence,
      healthCategory: healthCategory ?? this.healthCategory,
      coachTip: coachTip ?? this.coachTip,
      ingredients: ingredients ?? this.ingredients,
      imageUrl: imageUrl ?? this.imageUrl,
      scannedAt: scannedAt ?? this.scannedAt,
    );
  }
}

class DailyMealLogEntry {
  final String id;
  final String memberId;
  final String title;
  final int calories;
  final int protein;
  final int carbs;
  final int fats;
  final String portion;
  final String loggedAt;
  final String date;

  DailyMealLogEntry({
    required this.id,
    required this.memberId,
    required this.title,
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fats,
    required this.portion,
    required this.loggedAt,
    required this.date,
  });

  factory DailyMealLogEntry.fromJson(Map<String, dynamic> json) {
    return DailyMealLogEntry(
      id: json['id'] ?? '',
      memberId: json['memberId'] ?? '',
      title: json['title'] ?? 'Logged Meal',
      calories: json['calories'] ?? 0,
      protein: json['protein'] ?? 0,
      carbs: json['carbs'] ?? 0,
      fats: json['fats'] ?? 0,
      portion: json['portion'] ?? '1 serving',
      loggedAt: json['loggedAt'] ?? '',
      date: json['date'] ?? '',
    );
  }
}

class MealItem {
  final String title;
  final List<String> items;
  final int calories;
  final int protein;

  MealItem({
    required this.title,
    required this.items,
    required this.calories,
    required this.protein,
  });

  factory MealItem.fromJson(Map<String, dynamic> json) {
    return MealItem(
      title: json['title'] ?? 'Meal',
      items: (json['items'] as List? ?? []).map((i) => i.toString()).toList(),
      calories: json['calories'] ?? 400,
      protein: json['protein'] ?? 25,
    );
  }
}

class DietPlanData {
  final int dailyCalories;
  final int proteinTargetGrams;
  final int carbsTargetGrams;
  final int fatTargetGrams;
  final double waterTargetLiters;
  final String nutritionNotes;
  final List<MealItem> meals;

  DietPlanData({
    required this.dailyCalories,
    required this.proteinTargetGrams,
    required this.carbsTargetGrams,
    required this.fatTargetGrams,
    required this.waterTargetLiters,
    required this.nutritionNotes,
    required this.meals,
  });

  factory DietPlanData.fromJson(Map<String, dynamic> json) {
    return DietPlanData(
      dailyCalories: json['dailyCalories'] ?? 2400,
      proteinTargetGrams: json['proteinTargetGrams'] ?? 160,
      carbsTargetGrams: json['carbsTargetGrams'] ?? 220,
      fatTargetGrams: json['fatTargetGrams'] ?? 65,
      waterTargetLiters: (json['waterTargetLiters'] ?? 3.5).toDouble(),
      nutritionNotes: json['nutritionNotes'] ?? '',
      meals: (json['meals'] as List? ?? [])
          .map((m) => MealItem.fromJson(m))
          .toList(),
    );
  }
}

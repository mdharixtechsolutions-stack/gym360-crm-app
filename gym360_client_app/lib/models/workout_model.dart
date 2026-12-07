class ExerciseItem {
  final String name;
  final String sets;
  final String reps;
  final String weight;
  final String rest;
  final String target;
  bool isCompleted;

  ExerciseItem({
    required this.name,
    required this.sets,
    required this.reps,
    required this.weight,
    required this.rest,
    required this.target,
    this.isCompleted = false,
  });

  factory ExerciseItem.fromJson(Map<String, dynamic> json) {
    return ExerciseItem(
      name: json['name'] ?? 'Exercise',
      sets: json['sets']?.toString() ?? '3',
      reps: json['reps']?.toString() ?? '10',
      weight: json['weight']?.toString() ?? 'Bodyweight',
      rest: json['rest']?.toString() ?? '60s',
      target: json['target']?.toString() ?? 'General',
      isCompleted: json['isCompleted'] ?? false,
    );
  }
}

class WeeklySplitDay {
  final String day;
  final String focus;
  final String status;
  final bool isToday;

  WeeklySplitDay({
    required this.day,
    required this.focus,
    required this.status,
    required this.isToday,
  });

  factory WeeklySplitDay.fromJson(Map<String, dynamic> json) {
    return WeeklySplitDay(
      day: json['day'] ?? '',
      focus: json['focus'] ?? '',
      status: json['status'] ?? '',
      isToday: json['isToday'] ?? false,
    );
  }
}

class WorkoutPlanData {
  final String routineName;
  final String trainerNote;
  final List<ExerciseItem> exercises;
  final List<WeeklySplitDay> weeklySplit;

  WorkoutPlanData({
    required this.routineName,
    required this.trainerNote,
    required this.exercises,
    required this.weeklySplit,
  });

  factory WorkoutPlanData.fromJson(Map<String, dynamic> json) {
    return WorkoutPlanData(
      routineName: json['routineName'] ?? 'Performance Plan',
      trainerNote: json['trainerNote'] ?? '',
      exercises: (json['exercises'] as List? ?? [])
          .map((e) => ExerciseItem.fromJson(e))
          .toList(),
      weeklySplit: (json['weeklySplit'] as List? ?? [])
          .map((s) => WeeklySplitDay.fromJson(s))
          .toList(),
    );
  }
}

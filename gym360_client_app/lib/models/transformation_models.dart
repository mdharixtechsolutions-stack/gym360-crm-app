class TransformationPhotoEntry {
  final String photoUrl;
  final String date;
  final double weight;
  final double bodyFat;
  final String notes;

  TransformationPhotoEntry({
    required this.photoUrl,
    required this.date,
    required this.weight,
    required this.bodyFat,
    this.notes = '',
  });

  factory TransformationPhotoEntry.fromJson(Map<String, dynamic> json) {
    return TransformationPhotoEntry(
      photoUrl: json['photoUrl'] ?? 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&auto=format&fit=crop&q=80',
      date: json['date'] ?? '',
      weight: (json['weight'] ?? 75.0).toDouble(),
      bodyFat: (json['bodyFat'] ?? 18.0).toDouble(),
      notes: json['notes'] ?? '',
    );
  }

  Map<String, dynamic> toJson() => {
    'photoUrl': photoUrl,
    'date': date,
    'weight': weight,
    'bodyFat': bodyFat,
    'notes': notes,
  };
}

class TransformationTimelineEntry {
  final String id;
  final String date;
  final String phase;
  final double weight;
  final double bodyFat;
  final String photoUrl;
  final String notes;

  TransformationTimelineEntry({
    required this.id,
    required this.date,
    required this.phase,
    required this.weight,
    required this.bodyFat,
    required this.photoUrl,
    this.notes = '',
  });

  factory TransformationTimelineEntry.fromJson(Map<String, dynamic> json) {
    return TransformationTimelineEntry(
      id: json['id'] ?? '',
      date: json['date'] ?? '',
      phase: json['phase'] ?? 'Check-in',
      weight: (json['weight'] ?? 75.0).toDouble(),
      bodyFat: (json['bodyFat'] ?? 18.0).toDouble(),
      photoUrl: json['photoUrl'] ?? '',
      notes: json['notes'] ?? '',
    );
  }
}

class TransformationStats {
  final double weightLost;
  final double bodyFatReduced;
  final int weeksTrained;
  final int gymWorkoutsCompleted;

  TransformationStats({
    required this.weightLost,
    required this.bodyFatReduced,
    required this.weeksTrained,
    required this.gymWorkoutsCompleted,
  });

  factory TransformationStats.fromJson(Map<String, dynamic> json) {
    return TransformationStats(
      weightLost: (json['weightLost'] ?? 0).toDouble(),
      bodyFatReduced: (json['bodyFatReduced'] ?? 0).toDouble(),
      weeksTrained: json['weeksTrained'] ?? 0,
      gymWorkoutsCompleted: json['gymWorkoutsCompleted'] ?? 0,
    );
  }
}

class TransformationData {
  final String memberId;
  final TransformationPhotoEntry before;
  final TransformationPhotoEntry after;
  final List<TransformationTimelineEntry> timeline;
  final TransformationStats stats;

  TransformationData({
    required this.memberId,
    required this.before,
    required this.after,
    required this.timeline,
    required this.stats,
  });

  factory TransformationData.fromJson(Map<String, dynamic> json) {
    final tList = (json['timeline'] as List?)
            ?.map((e) => TransformationTimelineEntry.fromJson(e))
            .toList() ??
        [];

    return TransformationData(
      memberId: json['memberId'] ?? '',
      before: TransformationPhotoEntry.fromJson(json['before'] ?? {}),
      after: TransformationPhotoEntry.fromJson(json['after'] ?? {}),
      timeline: tList,
      stats: TransformationStats.fromJson(json['stats'] ?? {}),
    );
  }
}

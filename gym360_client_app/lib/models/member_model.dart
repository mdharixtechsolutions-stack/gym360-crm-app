class TrainerInfo {
  final String id;
  final String name;
  final String role;
  final String phone;
  final String avatarUrl;
  final String? whatsappLink;

  TrainerInfo({
    required this.id,
    required this.name,
    required this.role,
    required this.phone,
    required this.avatarUrl,
    this.whatsappLink,
  });

  factory TrainerInfo.fromJson(Map<String, dynamic> json) {
    return TrainerInfo(
      id: json['id'] ?? 'TRN-101',
      name: json['name'] ?? 'Vikram Singh',
      role: json['role'] ?? 'Head Coach',
      phone: json['phone'] ?? '+91 98440 22334',
      avatarUrl: json['avatarUrl'] ?? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      whatsappLink: json['whatsappLink'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'role': role,
      'phone': phone,
      'avatarUrl': avatarUrl,
      'whatsappLink': whatsappLink,
    };
  }
}

class MemberModel {
  final String id;
  final String fullName;
  final String phone;
  final String email;
  final String photoUrl;
  final String membershipType;
  final String packageId;
  final String startDate;
  final String endDate;
  final int daysRemaining;
  final bool isExpired;
  final String status;
  final String paymentStatus;
  final double joiningFee;
  final double paidAmount;
  final double dueAmount;
  final String goal;
  final double weight;
  final double height;
  final int dailyCalories;
  final int protein;
  final int carbs;
  final int fat;
  final TrainerInfo trainer;
  final String? token;

  MemberModel({
    required this.id,
    required this.fullName,
    required this.phone,
    required this.email,
    required this.photoUrl,
    required this.membershipType,
    required this.packageId,
    required this.startDate,
    required this.endDate,
    required this.daysRemaining,
    required this.isExpired,
    required this.status,
    required this.paymentStatus,
    required this.joiningFee,
    required this.paidAmount,
    required this.dueAmount,
    required this.goal,
    required this.weight,
    required this.height,
    required this.dailyCalories,
    required this.protein,
    required this.carbs,
    required this.fat,
    required this.trainer,
    this.token,
  });

  double get bmi {
    if (height <= 0 || weight <= 0) return 22.0;
    final hMeters = height / 100.0;
    return double.parse((weight / (hMeters * hMeters)).toStringAsFixed(1));
  }

  factory MemberModel.fromJson(Map<String, dynamic> json) {
    return MemberModel(
      id: json['id'] ?? json['_id'] ?? 'MEM-101',
      fullName: json['fullName'] ?? json['name'] ?? 'Member',
      phone: json['phone'] ?? json['contactPhone'] ?? '',
      email: json['email'] ?? '',
      photoUrl: json['photoUrl'] ?? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      membershipType: json['membershipType'] ?? json['membershipPlan'] ?? 'Standard',
      packageId: json['packageId'] ?? 'PKG-101',
      startDate: json['startDate'] ?? '2026-01-01',
      endDate: json['endDate'] ?? '2026-12-31',
      daysRemaining: json['daysRemaining'] is int ? json['daysRemaining'] : int.tryParse(json['daysRemaining']?.toString() ?? '180') ?? 180,
      isExpired: json['isExpired'] ?? false,
      status: json['status'] ?? 'Active',
      paymentStatus: json['paymentStatus'] ?? json['ledgerStatus'] ?? 'Paid',
      joiningFee: (json['joiningFee'] ?? json['joiningfee'] ?? 0).toDouble(),
      paidAmount: (json['paidAmount'] ?? 0).toDouble(),
      dueAmount: (json['dueAmount'] ?? 0).toDouble(),
      goal: json['goal'] ?? json['fitnessGoal'] ?? 'General Fitness',
      weight: (json['weight'] ?? json['mass'] ?? 70).toDouble(),
      height: (json['height'] ?? json['structure'] ?? 170).toDouble(),
      dailyCalories: (json['dailyCalories'] ?? 2400) is int ? (json['dailyCalories'] ?? 2400) : int.tryParse(json['dailyCalories'].toString()) ?? 2400,
      protein: (json['protein'] ?? 160) is int ? (json['protein'] ?? 160) : int.tryParse(json['protein'].toString()) ?? 160,
      carbs: (json['carbs'] ?? 220) is int ? (json['carbs'] ?? 220) : int.tryParse(json['carbs'].toString()) ?? 220,
      fat: (json['fat'] ?? 65) is int ? (json['fat'] ?? 65) : int.tryParse(json['fat'].toString()) ?? 65,
      trainer: json['trainer'] != null
          ? TrainerInfo.fromJson(json['trainer'])
          : TrainerInfo(
              id: 'TRN-101',
              name: json['trainerName'] ?? 'Vikram Singh',
              role: 'Head Strength Coach',
              phone: '+91 98440 22334',
              avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            ),
      token: json['token'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'fullName': fullName,
      'phone': phone,
      'email': email,
      'photoUrl': photoUrl,
      'membershipType': membershipType,
      'packageId': packageId,
      'startDate': startDate,
      'endDate': endDate,
      'daysRemaining': daysRemaining,
      'isExpired': isExpired,
      'status': status,
      'paymentStatus': paymentStatus,
      'joiningFee': joiningFee,
      'paidAmount': paidAmount,
      'dueAmount': dueAmount,
      'goal': goal,
      'weight': weight,
      'height': height,
      'dailyCalories': dailyCalories,
      'protein': protein,
      'carbs': carbs,
      'fat': fat,
      'trainer': trainer.toJson(),
      'token': token,
    };
  }
}

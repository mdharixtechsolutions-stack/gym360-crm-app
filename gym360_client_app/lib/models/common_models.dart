class AttendanceRecord {
  final String id;
  final String memberId;
  final String memberName;
  final String checkIn;
  final String checkOut;
  final String date;
  final String status;

  AttendanceRecord({
    required this.id,
    required this.memberId,
    required this.memberName,
    required this.checkIn,
    required this.checkOut,
    required this.date,
    required this.status,
  });

  factory AttendanceRecord.fromJson(Map<String, dynamic> json) {
    return AttendanceRecord(
      id: json['id'] ?? '',
      memberId: json['memberId'] ?? '',
      memberName: json['memberName'] ?? '',
      checkIn: json['checkIn'] ?? '--',
      checkOut: json['checkOut'] ?? '--',
      date: json['date'] ?? '',
      status: json['status'] ?? 'Checked Out',
    );
  }
}

class InvoiceRecord {
  final String id;
  final String date;
  final double amount;
  final double paidAmount;
  final double dueAmount;
  final String paymentMode;
  final String status;
  final List<String> items;

  InvoiceRecord({
    required this.id,
    required this.date,
    required this.amount,
    required this.paidAmount,
    required this.dueAmount,
    required this.paymentMode,
    required this.status,
    required this.items,
  });

  factory InvoiceRecord.fromJson(Map<String, dynamic> json) {
    return InvoiceRecord(
      id: json['id'] ?? '',
      date: json['date'] ?? '',
      amount: (json['amount'] ?? 0).toDouble(),
      paidAmount: (json['paidAmount'] ?? json['amount'] ?? 0).toDouble(),
      dueAmount: (json['dueAmount'] ?? 0).toDouble(),
      paymentMode: json['paymentMode'] ?? 'UPI',
      status: json['status'] ?? 'Paid',
      items: (json['items'] as List? ?? ['Gym Membership']).map((i) => i.toString()).toList(),
    );
  }
}

class StoreItemRecord {
  final String id;
  final String name;
  final String category;
  final double price;
  final int stock;
  final String brand;

  StoreItemRecord({
    required this.id,
    required this.name,
    required this.category,
    required this.price,
    required this.stock,
    required this.brand,
  });

  factory StoreItemRecord.fromJson(Map<String, dynamic> json) {
    return StoreItemRecord(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      category: json['category'] ?? 'Supplements',
      price: (json['sellPrice'] ?? json['price'] ?? 0).toDouble(),
      stock: (json['stock'] ?? 0) is int ? (json['stock'] ?? 0) : int.tryParse(json['stock'].toString()) ?? 0,
      brand: json['brand'] ?? 'Gym360 Pro',
    );
  }
}

import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/member_model.dart';

class AuthService extends ChangeNotifier {
  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  MemberModel? _currentMember;
  bool _isAuthenticated = false;

  MemberModel? get currentMember => _currentMember;
  bool get isAuthenticated => _isAuthenticated;

  static const String _storageKey = 'gym360_client_session';

  Future<void> initSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final jsonString = prefs.getString(_storageKey);
      if (jsonString != null && jsonString.isNotEmpty) {
        final Map<String, dynamic> data = jsonDecode(jsonString);
        _currentMember = MemberModel.fromJson(data);
        _isAuthenticated = true;
        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error restoring session: $e');
    }
  }

  Future<void> saveSession(MemberModel member) async {
    _currentMember = member;
    _isAuthenticated = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_storageKey, jsonEncode(member.toJson()));
    } catch (e) {
      debugPrint('Error saving session: $e');
    }
    notifyListeners();
  }

  Future<void> logout() async {
    _currentMember = null;
    _isAuthenticated = false;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_storageKey);
    } catch (e) {
      debugPrint('Error clearing session: $e');
    }
    notifyListeners();
  }

  void updateMember(MemberModel updated) {
    _currentMember = updated;
    saveSession(updated);
  }
}

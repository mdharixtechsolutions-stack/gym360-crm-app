import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';
import '../../config/app_theme.dart';
import '../../models/member_model.dart';
import '../../services/auth_service.dart';
import '../../services/api_service.dart';

class QrPassTab extends StatefulWidget {
  const QrPassTab({super.key});

  @override
  State<QrPassTab> createState() => _QrPassTabState();
}

class _QrPassTabState extends State<QrPassTab> {
  String _qrData = '';
  bool _isLoading = true;
  bool _isCheckedIn = false;
  MemberModel? _member;

  @override
  void initState() {
    super.initState();
    _member = AuthService().currentMember;
    _loadQrPass();
  }

  Future<void> _loadQrPass() async {
    if (_member == null) return;
    setState(() => _isLoading = true);

    final payload = await ApiService().getQRPass(_member!.id);
    if (mounted) {
      setState(() {
        _qrData = payload ?? 'GYM360:${_member!.id}';
        _isLoading = false;
      });
    }
  }

  Future<void> _handleSelfCheckIn() async {
    if (_member == null) return;
    setState(() => _isLoading = true);

    final res = await ApiService().checkIn(_member!.id);
    if (!mounted) return;
    setState(() {
      _isLoading = false;
      _isCheckedIn = true;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(res['message'] ?? 'Check-in processed successfully!'),
        backgroundColor: AppTheme.primaryLimeDark,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final member = _member ?? AuthService().currentMember;

    if (member == null) {
      return const Center(child: Text('No active session'));
    }

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Digital Entry Pass'),
        actions: [
          IconButton(
            onPressed: _loadQrPass,
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLimeDark),
            tooltip: 'Refresh Pass',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
        child: Column(
          children: [
            const Text(
              'Scan this QR at the turnstile gate or gym reception scanner to check in.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 12,
                color: AppTheme.textMuted,
              ),
            ),
            const SizedBox(height: 20),

            // Pass Container (White Card with QR for Maximum Scanner Contrast)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 26),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(28),
                boxShadow: [
                  BoxShadow(
                    color: AppTheme.primaryLime.withValues(alpha: 0.15),
                    blurRadius: 36,
                    spreadRadius: 4,
                  ),
                ],
              ),
              child: Column(
                children: [
                  // Gym360 Header
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(6),
                            decoration: BoxDecoration(
                              color: AppTheme.textDark,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Icon(Icons.fitness_center_rounded, color: AppTheme.primaryLime, size: 16),
                          ),
                          const SizedBox(width: 8),
                          const Text(
                            'GYM360 PASS',
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 1.2,
                              color: AppTheme.textDark,
                            ),
                          ),
                        ],
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: AppTheme.primaryLime,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Text(
                          'VERIFIED',
                          style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: AppTheme.textDark),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  // QR Code
                  _isLoading
                      ? const SizedBox(
                          height: 200,
                          width: 200,
                          child: Center(
                            child: CircularProgressIndicator(color: AppTheme.textDark),
                          ),
                        )
                      : Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            border: Border.all(color: Colors.black12, width: 2),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: QrImageView(
                            data: _qrData.isNotEmpty ? _qrData : 'GYM360:${member.id}',
                            version: QrVersions.auto,
                            size: 190.0,
                            eyeStyle: const QrEyeStyle(
                              eyeShape: QrEyeShape.square,
                              color: AppTheme.textDark,
                            ),
                            dataModuleStyle: const QrDataModuleStyle(
                              dataModuleShape: QrDataModuleShape.square,
                              color: AppTheme.textDark,
                            ),
                          ),
                        ),
                  const SizedBox(height: 16),

                  // Dynamic Security Stamp
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.05),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.security_rounded, size: 14, color: AppTheme.accentEmerald),
                        const SizedBox(width: 6),
                        Text(
                          'Token: ${member.id.substring(0, member.id.length > 8 ? 8 : member.id.length)} • Encrypted',
                          style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.textDark),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Divider(color: Colors.black12, height: 1),
                  const SizedBox(height: 16),

                  // Member Details
                  Text(
                    member.fullName,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w900,
                      color: AppTheme.textDark,
                      letterSpacing: -0.5,
                    ),
                  ),
                  Text(
                    member.membershipType,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: Colors.black.withValues(alpha: 0.6),
                    ),
                  ),
                  const SizedBox(height: 12),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildPassDetail('MEMBER ID', member.id),
                      _buildPassDetail('VALID TILL', member.endDate),
                      _buildPassDetail('STATUS', member.isExpired ? 'EXPIRED' : 'ACTIVE'),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Tap-to-Check-In Action Button
            ElevatedButton.icon(
              onPressed: _isLoading ? null : _handleSelfCheckIn,
              icon: Icon(
                _isCheckedIn ? Icons.check_circle_rounded : Icons.flash_on_rounded,
                color: AppTheme.textDark,
              ),
              label: Text(
                _isCheckedIn ? 'CHECKED IN TODAY' : 'TAP TO SELF CHECK-IN',
                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: _isCheckedIn ? AppTheme.accentEmerald : AppTheme.primaryLime,
                padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 24),
                minimumSize: const Size(double.infinity, 50),
              ),
            ),
            const SizedBox(height: 18),

            // Entrance Instructions Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.bgCardBorder),
              ),
              child: const Column(
                children: [
                  Row(
                    children: [
                      Icon(Icons.brightness_high_rounded, color: AppTheme.accentAmber, size: 20),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Tip: Increase your screen brightness for fast optical scanning at the entry barrier.',
                          style: TextStyle(fontSize: 11, color: AppTheme.textMuted),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPassDetail(String label, String value) {
    return Column(
      children: [
        Text(
          label,
          style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.black.withValues(alpha: 0.4)),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppTheme.textDark),
        ),
      ],
    );
  }
}

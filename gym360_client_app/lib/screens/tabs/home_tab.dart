import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../models/member_model.dart';
import '../../services/auth_service.dart';
import '../../services/api_service.dart';
import '../sub_screens/ai_coach_screen.dart';
import '../sub_screens/store_screen.dart';
import '../sub_screens/meal_scanner_screen.dart';
import '../sub_screens/transformation_screen.dart';
import 'package:url_launcher/url_launcher.dart';

class HomeTab extends StatefulWidget {
  final Function(int) onNavigateToTab;

  const HomeTab({super.key, required this.onNavigateToTab});

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  bool _isCheckingIn = false;
  MemberModel? _member;

  @override
  void initState() {
    super.initState();
    _member = AuthService().currentMember;
    _refreshProfile();
  }

  Future<void> _refreshProfile() async {
    if (_member == null) return;
    final updated = await ApiService().getProfile(_member!.id, _member!.phone);
    if (updated != null && mounted) {
      setState(() {
        _member = updated;
      });
      AuthService().updateMember(updated);
    }
  }

  Future<void> _handleInstantCheckIn() async {
    if (_member == null) return;
    setState(() => _isCheckingIn = true);

    final res = await ApiService().checkIn(_member!.id);
    if (!mounted) return;
    setState(() => _isCheckingIn = false);

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.bgSurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Row(
          children: [
            Icon(
              res['success'] == true ? Icons.check_circle_rounded : Icons.info_outline_rounded,
              color: res['success'] == true ? AppTheme.primaryLime : AppTheme.accentRose,
            ),
            const SizedBox(width: 10),
            Text(
              res['action'] == 'CHECKED_OUT' ? 'Checked Out' : 'Checked In',
              style: const TextStyle(color: AppTheme.textDark, fontSize: 18),
            ),
          ],
        ),
        content: Text(
          res['message'] ?? 'Attendance logged successfully',
          style: const TextStyle(color: AppTheme.textMuted),
        ),
        actions: [
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  void _launchWhatsAppTrainer() async {
    final phone = _member?.trainer.phone.replaceAll(RegExp(r'[^0-9]'), '') ?? '919844022334';
    final url = Uri.parse('https://wa.me/$phone?text=Hi%20Coach%20${_member?.trainer.name}%2C%20checking%20in%20from%20Gym360!');
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    final member = _member ?? AuthService().currentMember;
    if (member == null) {
      return const Center(child: CircularProgressIndicator(color: AppTheme.primaryLime));
    }

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      body: SafeArea(
        top: true,
        bottom: false,
        child: RefreshIndicator(
          onRefresh: _refreshProfile,
          color: AppTheme.primaryLimeDark,
          backgroundColor: AppTheme.bgSurface,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.only(left: 20.0, right: 20.0, top: 12.0, bottom: 24.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top Bar Greeting & Photo
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Welcome Back,',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppTheme.textMuted,
                          ),
                        ),
                        Text(
                          member.fullName,
                          style: const TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w900,
                            letterSpacing: -0.5,
                            color: AppTheme.textDark,
                          ),
                        ),
                      ],
                    ),
                    Row(
                      children: [
                        IconButton(
                          onPressed: () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(builder: (_) => const StoreScreen()),
                            );
                          },
                          icon: const Icon(Icons.shopping_bag_outlined, color: AppTheme.primaryLimeDark),
                          style: IconButton.styleFrom(
                            backgroundColor: AppTheme.bgSurface,
                            padding: const EdgeInsets.all(10),
                          ),
                        ),
                        const SizedBox(width: 8),
                        CircleAvatar(
                          radius: 22,
                          backgroundColor: AppTheme.primaryLimeLight,
                          backgroundImage: NetworkImage(member.photoUrl),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 20),

              // Digital Membership Card (Hero Glassmorphic Design)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF1E293B), Color(0xFF0F172A)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: AppTheme.primaryLime.withValues(alpha: 0.3), width: 1.5),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.primaryLime.withValues(alpha: 0.08),
                      blurRadius: 28,
                      offset: const Offset(0, 10),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: AppTheme.primaryLime,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: const Icon(Icons.fitness_center_rounded, size: 16, color: AppTheme.textDark),
                            ),
                            const SizedBox(width: 8),
                            const Text(
                              'GYM360 ATHLETE PASS',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                letterSpacing: 1.2,
                                color: AppTheme.primaryLime,
                              ),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: member.isExpired
                                ? AppTheme.accentRose.withValues(alpha: 0.2)
                                : AppTheme.accentEmerald.withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: member.isExpired ? AppTheme.accentRose : AppTheme.accentEmerald,
                              width: 1,
                            ),
                          ),
                          child: Text(
                            member.isExpired ? 'EXPIRED' : 'ACTIVE',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w900,
                              color: member.isExpired ? AppTheme.accentRose : AppTheme.accentEmerald,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),

                    Text(
                      member.membershipType.toUpperCase(),
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w900,
                        color: AppTheme.textLight,
                        letterSpacing: -0.5,
                      ),
                    ),
                    Text(
                      'Member ID: ${member.id}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppTheme.textMuted,
                      ),
                    ),
                    const SizedBox(height: 20),

                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('VALID UNTIL', style: TextStyle(fontSize: 10, color: AppTheme.textMuted, fontWeight: FontWeight.bold)),
                            Text(
                              member.endDate,
                              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppTheme.textLight),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          decoration: BoxDecoration(
                            color: AppTheme.primaryLime.withValues(alpha: 0.15),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: AppTheme.primaryLime.withValues(alpha: 0.4)),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.timer_outlined, size: 16, color: AppTheme.primaryLime),
                              const SizedBox(width: 6),
                              Text(
                                '${member.daysRemaining} Days Left',
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w800,
                                  color: AppTheme.primaryLime,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Quick Actions Row
              Row(
                children: [
                  Expanded(
                    child: _buildActionTile(
                      icon: Icons.qr_code_scanner_rounded,
                      label: 'QR Pass',
                      color: AppTheme.primaryLime,
                      onTap: () => widget.onNavigateToTab(1),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _buildActionTile(
                      icon: Icons.flash_on_rounded,
                      label: _isCheckingIn ? 'Processing...' : 'Instant Check-in',
                      color: AppTheme.accentCyan,
                      onTap: _isCheckingIn ? null : _handleInstantCheckIn,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _buildActionTile(
                      icon: Icons.chat_rounded,
                      label: 'WhatsApp Coach',
                      color: AppTheme.accentEmerald,
                      onTap: _launchWhatsAppTrainer,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _buildActionTile(
                      icon: Icons.smart_toy_rounded,
                      label: 'AI Coach',
                      color: AppTheme.accentPurple,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => AICoachScreen(
                              goal: member.goal,
                              weight: member.weight,
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Quick Features: AI Meal Scanner & Transformation
              Row(
                children: [
                  Expanded(
                    child: InkWell(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const MealScannerScreen(),
                          ),
                        );
                      },
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [Color(0xFFECFDF5), Color(0xFFF0FDF4)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFBBF7D0)),
                          boxShadow: AppTheme.cardShadow,
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: const Color(0xFF16A34A),
                                borderRadius: BorderRadius.circular(12),
                                boxShadow: [
                                  BoxShadow(
                                    color: const Color(0xFF16A34A).withValues(alpha: 0.3),
                                    blurRadius: 8,
                                    offset: const Offset(0, 3),
                                  ),
                                ],
                              ),
                              child: const Icon(Icons.document_scanner_rounded, color: Colors.white, size: 20),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Meal Scanner',
                                    style: TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 13,
                                      color: Color(0xFF0F172A),
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    'AI Kcal & Macros',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: const Color(0xFF0F172A).withValues(alpha: 0.65),
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: InkWell(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const TransformationScreen(),
                          ),
                        );
                      },
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [Color(0xFFEFF6FF), Color(0xFFF0F9FF)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFBFDBFE)),
                          boxShadow: AppTheme.cardShadow,
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: const Color(0xFF2563EB),
                                borderRadius: BorderRadius.circular(12),
                                boxShadow: [
                                  BoxShadow(
                                    color: const Color(0xFF2563EB).withValues(alpha: 0.3),
                                    blurRadius: 8,
                                    offset: const Offset(0, 3),
                                  ),
                                ],
                              ),
                              child: const Icon(Icons.compare_arrows_rounded, color: Colors.white, size: 20),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Before / After',
                                    style: TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 13,
                                      color: Color(0xFF0F172A),
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    'Photo Compare',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: const Color(0xFF0F172A).withValues(alpha: 0.65),
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Today's Workout Routine Card
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: AppTheme.bgSurface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppTheme.bgCardBorder),
                  boxShadow: AppTheme.cardShadow,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: AppTheme.accentCyan.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: const Icon(Icons.fitness_center, color: AppTheme.accentCyan, size: 18),
                            ),
                            const SizedBox(width: 10),
                            const Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  "TODAY'S WORKOUT",
                                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: AppTheme.accentCyan, letterSpacing: 1.0),
                                ),
                                Text(
                                  'Push Strength & Hypertrophy',
                                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: AppTheme.textDark),
                                ),
                              ],
                            ),
                          ],
                        ),
                        TextButton(
                          onPressed: () => widget.onNavigateToTab(2),
                          child: const Text('Track >', style: TextStyle(color: AppTheme.primaryLimeDark, fontWeight: FontWeight.w800)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    const Divider(color: AppTheme.bgCardBorder, height: 1),
                    const SizedBox(height: 14),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        _buildStatCol('6 Exercises', 'Target Volume'),
                        _buildStatCol('45-60 min', 'Estimated Time'),
                        _buildStatCol(member.trainer.name.split(' ')[0], 'Coach Assigned'),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Daily Nutrition & Macros Overview
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: AppTheme.bgSurface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppTheme.bgCardBorder),
                  boxShadow: AppTheme.cardShadow,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'DAILY MACRO TARGETS',
                          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w900, letterSpacing: 1.0, color: AppTheme.textMuted),
                        ),
                        InkWell(
                          onTap: () => widget.onNavigateToTab(3),
                          child: const Text(
                            'View Diet Plan >',
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppTheme.primaryLimeDark),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        // Calories Badge
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                          decoration: BoxDecoration(
                            color: AppTheme.primaryLimeLight,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: AppTheme.primaryLimeDark.withValues(alpha: 0.3)),
                          ),
                          child: Column(
                            children: [
                              const Icon(Icons.local_fire_department_rounded, color: AppTheme.primaryLimeDark, size: 24),
                              const SizedBox(height: 4),
                              Text(
                                '${member.dailyCalories}',
                                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: AppTheme.primaryLimeDeep),
                              ),
                              const Text('kcal / day', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: AppTheme.primaryLimeDark)),
                            ],
                          ),
                        ),
                        const SizedBox(width: 16),

                        // Macro Bars
                        Expanded(
                          child: Column(
                            children: [
                              _buildMacroRow('Protein', '${member.protein}g', 0.85, AppTheme.accentCyan),
                              const SizedBox(height: 8),
                              _buildMacroRow('Carbs', '${member.carbs}g', 0.65, AppTheme.accentAmber),
                              const SizedBox(height: 8),
                              _buildMacroRow('Fats', '${member.fat}g', 0.45, AppTheme.accentRose),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Streak & Motivation Box (Website Lime-100 Theme)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                decoration: BoxDecoration(
                  color: AppTheme.primaryLimeLight,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppTheme.primaryLimeDark.withValues(alpha: 0.3)),
                ),
                child: Row(
                  children: [
                    const Text('🔥', style: TextStyle(fontSize: 26)),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Active Consistency Streak',
                            style: TextStyle(fontWeight: FontWeight.w900, color: AppTheme.primaryLimeDeep, fontSize: 13),
                          ),
                          Text(
                            'You logged workout attendance 5 times this month. Keep pushing!',
                            style: TextStyle(color: AppTheme.primaryLimeDeep.withValues(alpha: 0.8), fontSize: 11, fontWeight: FontWeight.w600),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
      ),
    );
  }

  Widget _buildActionTile({
    required IconData icon,
    required String label,
    required Color color,
    VoidCallback? onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 6),
        decoration: BoxDecoration(
          color: AppTheme.bgSurface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppTheme.bgCardBorder),
          boxShadow: AppTheme.cardShadow,
        ),
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: color, size: 20),
            ),
            const SizedBox(height: 8),
            Text(
              label,
              textAlign: TextAlign.center,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w800,
                color: AppTheme.textDark,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatCol(String val, String title) {
    return Column(
      children: [
        Text(val, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: AppTheme.textDark)),
        Text(title, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppTheme.textMuted)),
      ],
    );
  }

  Widget _buildMacroRow(String label, String value, double progress, Color color) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: AppTheme.textDark)),
            Text(value, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color)),
          ],
        ),
        const SizedBox(height: 3),
        LinearProgressIndicator(
          value: progress,
          backgroundColor: AppTheme.bgCardSubtle,
          valueColor: AlwaysStoppedAnimation<Color>(color),
          borderRadius: BorderRadius.circular(6),
          minHeight: 5,
        ),
      ],
    );
  }
}

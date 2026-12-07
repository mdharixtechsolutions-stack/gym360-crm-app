import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../services/auth_service.dart';


import '../sub_screens/invoices_screen.dart';
import '../sub_screens/store_screen.dart';
import '../sub_screens/ai_coach_screen.dart';
import '../sub_screens/transformation_screen.dart';
import '../login_screen.dart';
import 'package:url_launcher/url_launcher.dart';

class ProfileTab extends StatelessWidget {
  const ProfileTab({super.key});

  void _callTrainer(String rawPhone) async {
    final phone = rawPhone.replaceAll(RegExp(r'[^0-9+]'), '');
    final url = Uri.parse('tel:$phone');
    if (await canLaunchUrl(url)) {
      await launchUrl(url);
    }
  }

  void _whatsappTrainer(String rawPhone, String trainerName) async {
    final phone = rawPhone.replaceAll(RegExp(r'[^0-9]'), '');
    final url = Uri.parse('https://wa.me/$phone?text=Hi%20Coach%20$trainerName%2C%20I%20have%20a%20question%20regarding%20my%20Gym360%20fitness%20plan.');
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    }
  }

  void _handleLogout(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.bgSurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Log Out', style: TextStyle(color: AppTheme.textDark, fontWeight: FontWeight.bold)),
        content: const Text('Are you sure you want to sign out from Gym360 on this device?', style: TextStyle(color: AppTheme.textMuted)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel', style: TextStyle(color: AppTheme.textMuted)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppTheme.accentRose),
            onPressed: () async {
              Navigator.pop(ctx);
              await AuthService().logout();
              if (context.mounted) {
                Navigator.pushAndRemoveUntil(
                  context,
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                  (route) => false,
                );
              }
            },
            child: const Text('Log Out', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final member = AuthService().currentMember;
    if (member == null) {
      return const Center(child: Text('No active session'));
    }

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Member Profile'),
        actions: [
          IconButton(
            onPressed: () => _handleLogout(context),
            icon: const Icon(Icons.logout_rounded, color: AppTheme.accentRose),
            tooltip: 'Log Out',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
        child: Column(
          children: [
            // Member Avatar & Bio Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: AppTheme.bgCardBorder),
                boxShadow: AppTheme.cardShadow,
              ),
              child: Column(
                children: [
                  CircleAvatar(
                    radius: 42,
                    backgroundColor: AppTheme.primaryLimeLight,
                    backgroundImage: NetworkImage(member.photoUrl),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    member.fullName,
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w900,
                      letterSpacing: -0.5,
                      color: AppTheme.textDark,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${member.phone} • Member ID: ${member.id}',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppTheme.textMuted),
                  ),
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                    decoration: BoxDecoration(
                      color: AppTheme.primaryLimeLight,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: AppTheme.primaryLimeDark.withValues(alpha: 0.3)),
                    ),
                    child: Text(
                      '${member.membershipType.toUpperCase()} PLAN',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w900,
                        color: AppTheme.primaryLimeDeep,
                        letterSpacing: 0.8,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Biometric Stats Grid
            Row(
              children: [
                Expanded(child: _buildBioTile('Weight', '${member.weight} kg', Icons.monitor_weight_outlined, AppTheme.accentCyan)),
                const SizedBox(width: 10),
                Expanded(child: _buildBioTile('Height', '${member.height.round()} cm', Icons.height_rounded, AppTheme.accentAmber)),
                const SizedBox(width: 10),
                Expanded(child: _buildBioTile('BMI', '${member.bmi}', Icons.speed_rounded, AppTheme.primaryLimeDark)),
              ],
            ),
            const SizedBox(height: 16),

            // Before & After Transformation Progress Card
            InkWell(
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const TransformationScreen()),
                );
              },
              borderRadius: BorderRadius.circular(20),
              child: Container(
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
                                color: AppTheme.primaryLimeLight,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: const Icon(Icons.compare_rounded, color: AppTheme.primaryLimeDeep, size: 20),
                            ),
                            const SizedBox(width: 10),
                            const Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'BEFORE & AFTER PHOTOS',
                                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: AppTheme.textMuted, letterSpacing: 1.0),
                                ),
                                SizedBox(height: 2),
                                Text(
                                  'Body Transformation Tracker',
                                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppTheme.textDark),
                                ),
                              ],
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppTheme.primaryLime,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Text(
                            '-12.7 kg',
                            style: TextStyle(fontSize: 11, fontWeight: FontWeight.w900, color: AppTheme.textDark),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        height: 90,
                        width: double.infinity,
                        color: AppTheme.bgDarkCard,
                        child: Stack(
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Image.network(
                                    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
                                    fit: BoxFit.cover,
                                    height: 90,
                                  ),
                                ),
                                Container(width: 2, color: AppTheme.primaryLime),
                                Expanded(
                                  child: Image.network(
                                    'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400&auto=format&fit=crop&q=80',
                                    fit: BoxFit.cover,
                                    height: 90,
                                  ),
                                ),
                              ],
                            ),
                            Container(
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [Colors.black.withValues(alpha: 0.2), Colors.black.withValues(alpha: 0.6)],
                                  begin: Alignment.topCenter,
                                  end: Alignment.bottomCenter,
                                ),
                              ),
                            ),
                            const Positioned(
                              left: 12,
                              bottom: 8,
                              child: Text('BEFORE: 86.5 kg', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.white)),
                            ),
                            const Positioned(
                              right: 12,
                              bottom: 8,
                              child: Text('AFTER: 73.8 kg', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.primaryLime)),
                            ),
                            const Center(
                              child: CircleAvatar(
                                radius: 14,
                                backgroundColor: AppTheme.primaryLime,
                                child: Icon(Icons.compare_arrows_rounded, size: 16, color: AppTheme.textDark),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    const Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Upload photo • Split comparison slider',
                          style: TextStyle(fontSize: 11, color: AppTheme.textMuted),
                        ),
                        Row(
                          children: [
                            Text(
                              'Open Tracker',
                              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppTheme.primaryLimeDark),
                            ),
                            SizedBox(width: 4),
                            Icon(Icons.arrow_forward_ios_rounded, size: 10, color: AppTheme.primaryLimeDark),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Assigned Personal Trainer Card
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
                  const Text(
                    'ASSIGNED PERSONAL COACH',
                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 1.0, color: AppTheme.textMuted),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 24,
                        backgroundColor: AppTheme.primaryLimeLight,
                        backgroundImage: NetworkImage(member.trainer.avatarUrl),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              member.trainer.name,
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: AppTheme.textDark),
                            ),
                            Text(
                              member.trainer.role,
                              style: const TextStyle(fontSize: 11, color: AppTheme.textMuted, fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        onPressed: () => _callTrainer(member.trainer.phone),
                        icon: const Icon(Icons.phone_rounded, color: AppTheme.primaryLimeDark),
                        style: IconButton.styleFrom(backgroundColor: AppTheme.bgCardSubtle),
                      ),
                      const SizedBox(width: 6),
                      IconButton(
                        onPressed: () => _whatsappTrainer(member.trainer.phone, member.trainer.name),
                        icon: const Icon(Icons.chat_rounded, color: AppTheme.accentEmerald),
                        style: IconButton.styleFrom(backgroundColor: AppTheme.bgCardSubtle),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Membership & Billing Summary
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppTheme.bgCardBorder),
                boxShadow: AppTheme.cardShadow,
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'MEMBERSHIP FEES & INVOICES',
                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 1.0, color: AppTheme.textMuted),
                      ),
                      InkWell(
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => InvoicesScreen(memberId: member.id),
                            ),
                          );
                        },
                        child: const Text('View All >', style: TextStyle(color: AppTheme.primaryLimeDark, fontSize: 12, fontWeight: FontWeight.w800)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildFeeCol('₹${member.joiningFee.round()}', 'Total Fee'),
                      _buildFeeCol('₹${member.paidAmount.round()}', 'Paid Amount'),
                      _buildFeeCol(
                        '₹${member.dueAmount.round()}',
                        'Due Amount',
                        color: member.dueAmount > 0 ? AppTheme.accentRose : AppTheme.accentEmerald,
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Additional Navigation Tools
            _buildNavRow(
              icon: Icons.smart_toy_rounded,
              title: 'AI Fitness Coach Assistant',
              subtitle: 'Ask questions regarding sets, reps, supplements',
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
            const SizedBox(height: 10),
            _buildNavRow(
              icon: Icons.storefront_rounded,
              title: 'Supplements & Gym Gear Store',
              subtitle: 'Order Whey, Creatine, Belts & Shakers',
              color: AppTheme.accentCyan,
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const StoreScreen()),
                );
              },
            ),
            const SizedBox(height: 24),

            // Logout Button
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () => _handleLogout(context),
                icon: const Icon(Icons.logout_rounded, color: AppTheme.accentRose),
                label: const Text('SIGN OUT OF ACCOUNT', style: TextStyle(color: AppTheme.accentRose, fontWeight: FontWeight.bold)),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: AppTheme.accentRose, width: 1.2),
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildBioTile(String label, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppTheme.bgSurface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.bgCardBorder),
        boxShadow: AppTheme.cardShadow,
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 20),
          const SizedBox(height: 6),
          Text(value, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: AppTheme.textDark)),
          Text(label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppTheme.textMuted)),
        ],
      ),
    );
  }

  Widget _buildFeeCol(String amount, String title, {Color? color}) {
    return Column(
      children: [
        Text(amount, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: color ?? AppTheme.textDark)),
        const SizedBox(height: 2),
        Text(title, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppTheme.textMuted)),
      ],
    );
  }

  Widget _buildNavRow({
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.bgSurface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: AppTheme.bgCardBorder),
          boxShadow: AppTheme.cardShadow,
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppTheme.textDark)),
                  const SizedBox(height: 2),
                  Text(subtitle, style: const TextStyle(fontSize: 11, color: AppTheme.textMuted)),
                ],
              ),
            ),
            const Icon(Icons.arrow_forward_ios_rounded, color: AppTheme.textMuted, size: 14),
          ],
        ),
      ),
    );
  }
}

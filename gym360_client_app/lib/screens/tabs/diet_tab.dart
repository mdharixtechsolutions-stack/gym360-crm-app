import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../models/diet_model.dart';
import '../../services/auth_service.dart';
import '../../services/api_service.dart';
import '../sub_screens/meal_scanner_screen.dart';

class DietTab extends StatefulWidget {
  const DietTab({super.key});

  @override
  State<DietTab> createState() => _DietTabState();
}

class _DietTabState extends State<DietTab> {
  DietPlanData? _diet;
  bool _isLoading = true;
  int _waterGlasses = 4; // Out of 8

  @override
  void initState() {
    super.initState();
    _loadDiet();
  }

  Future<void> _loadDiet() async {
    final member = AuthService().currentMember;
    if (member == null) return;
    setState(() => _isLoading = true);

    final data = await ApiService().getDietPlan(member.id);
    if (mounted) {
      setState(() {
        _diet = data;
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: AppTheme.bgApp,
        body: Center(child: CircularProgressIndicator(color: AppTheme.primaryLimeDark)),
      );
    }

    final diet = _diet;
    if (diet == null) {
      return const Scaffold(
        backgroundColor: AppTheme.bgApp,
        body: Center(child: Text('No nutrition plan assigned yet.', style: TextStyle(color: AppTheme.textMuted))),
      );
    }

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Nutrition & Diet Plan'),
        actions: [
          IconButton(
            onPressed: () async {
              final refresh = await Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const MealScannerScreen()),
              );
              if (refresh == true) _loadDiet();
            },
            icon: const Icon(Icons.camera_alt_outlined, color: AppTheme.primaryLimeDark),
            tooltip: 'Scan Meal',
          ),
          IconButton(
            onPressed: _loadDiet,
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLimeDark),
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // AI Meal Kcal Scanner Banner Card
            InkWell(
              onTap: () async {
                final refresh = await Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const MealScannerScreen()),
                );
                if (refresh == true) _loadDiet();
              },
              borderRadius: BorderRadius.circular(20),
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF365314), Color(0xFF14532D)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.primaryLime.withValues(alpha: 0.2),
                      blurRadius: 18,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppTheme.primaryLime,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(
                        Icons.camera_alt_rounded,
                        color: AppTheme.textDark,
                        size: 26,
                      ),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Text(
                                'AI MEAL KCAL SCANNER',
                                style: TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w900,
                                  color: AppTheme.primaryLime,
                                  letterSpacing: 1.0,
                                ),
                              ),
                              SizedBox(width: 4),
                              Icon(Icons.auto_awesome_rounded, color: AppTheme.primaryLime, size: 14),
                            ],
                          ),
                          SizedBox(height: 3),
                          Text(
                            'Scan Food with Camera',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w900,
                              color: Colors.white,
                              letterSpacing: -0.3,
                            ),
                          ),
                          Text(
                            'Instant calories & macro detection',
                            style: TextStyle(
                              fontSize: 11,
                              color: Color(0xFFD9F99D),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Icon(
                      Icons.arrow_forward_ios_rounded,
                      color: Colors.white,
                      size: 16,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Daily Calorie & Macro Target Card (Hero Dark Slate Card)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: AppTheme.heroPassGradient,
                borderRadius: BorderRadius.circular(22),
                boxShadow: AppTheme.darkCardShadow,
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'TARGET CALORIES',
                            style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: AppTheme.primaryLime, letterSpacing: 1.0),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${diet.dailyCalories} kcal',
                            style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: Colors.white),
                          ),
                        ],
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: AppTheme.primaryLime.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppTheme.primaryLime.withValues(alpha: 0.3)),
                        ),
                        child: const Row(
                          children: [
                            Icon(Icons.bolt_rounded, size: 16, color: AppTheme.primaryLime),
                            SizedBox(width: 4),
                            Text(
                              'Optimized',
                              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: AppTheme.primaryLime),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  // Macro Pills
                  Row(
                    children: [
                      Expanded(
                        child: _buildMacroCard('PROTEIN', '${diet.proteinTargetGrams}g', AppTheme.accentCyan),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _buildMacroCard('CARBS', '${diet.carbsTargetGrams}g', AppTheme.accentAmber),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _buildMacroCard('FATS', '${diet.fatTargetGrams}g', AppTheme.accentRose),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Daily Water Intake Tracker
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(18),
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
                          const Icon(Icons.water_drop_rounded, color: AppTheme.accentCyan, size: 20),
                          const SizedBox(width: 8),
                          Text(
                            'Hydration: ${_waterGlasses * 0.4}L / ${diet.waterTargetLiters}L',
                            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppTheme.textDark),
                          ),
                        ],
                      ),
                      Text(
                        '$_waterGlasses / 8 Glasses',
                        style: const TextStyle(fontSize: 11, color: AppTheme.accentCyan, fontWeight: FontWeight.w800),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: List.generate(8, (index) {
                      final isDrank = index < _waterGlasses;
                      return InkWell(
                        onTap: () {
                          setState(() {
                            _waterGlasses = index + 1;
                          });
                        },
                        borderRadius: BorderRadius.circular(8),
                        child: Container(
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: isDrank ? AppTheme.accentCyan.withValues(alpha: 0.15) : AppTheme.bgCardSubtle,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: isDrank ? AppTheme.accentCyan : AppTheme.bgCardBorder,
                            ),
                          ),
                          child: Icon(
                            Icons.water_drop_rounded,
                            size: 16,
                            color: isDrank ? AppTheme.accentCyan : AppTheme.textMuted.withValues(alpha: 0.4),
                          ),
                        ),
                      );
                    }),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 22),

            // Meal Schedule Header
            const Text(
              'MEAL BY MEAL SCHEDULE',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w900,
                letterSpacing: 1.2,
                color: AppTheme.textMuted,
              ),
            ),
            const SizedBox(height: 12),

            // Meals
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: diet.meals.length,
              separatorBuilder: (ctx, i) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final meal = diet.meals[index];
                return Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppTheme.bgSurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppTheme.bgCardBorder),
                    boxShadow: AppTheme.cardShadow,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            meal.title,
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: AppTheme.primaryLimeDeep,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: AppTheme.bgCardSubtle,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${meal.calories} kcal • ${meal.protein}g P',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: AppTheme.textDark,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      ...meal.items.map((it) => Padding(
                        padding: const EdgeInsets.only(bottom: 4.0),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('• ', style: TextStyle(color: AppTheme.primaryLimeDark, fontWeight: FontWeight.bold)),
                            Expanded(
                              child: Text(
                                it,
                                style: const TextStyle(fontSize: 12, color: AppTheme.textBody),
                              ),
                            ),
                          ],
                        ),
                      )),
                    ],
                  ),
                );
              },
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildMacroCard(String label, String value, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withValues(alpha: 0.4)),
      ),
      child: Column(
        children: [
          Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: color)),
          const SizedBox(height: 4),
          Text(value, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Colors.white)),
        ],
      ),
    );
  }
}

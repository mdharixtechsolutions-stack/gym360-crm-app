import 'dart:async';
import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../models/workout_model.dart';
import '../../services/auth_service.dart';
import '../../services/api_service.dart';

class WorkoutTab extends StatefulWidget {
  const WorkoutTab({super.key});

  @override
  State<WorkoutTab> createState() => _WorkoutTabState();
}

class _WorkoutTabState extends State<WorkoutTab> {
  WorkoutPlanData? _plan;
  bool _isLoading = true;
  int _selectedDayIndex = 0;

  // Rest Timer State
  int _timerSeconds = 0;
  Timer? _restTimer;

  @override
  void initState() {
    super.initState();
    _loadWorkout();
  }

  @override
  void dispose() {
    _restTimer?.cancel();
    super.dispose();
  }

  void _startRestTimer(int seconds) {
    _restTimer?.cancel();
    setState(() => _timerSeconds = seconds);
    _restTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_timerSeconds > 0) {
        setState(() => _timerSeconds--);
      } else {
        timer.cancel();
      }
    });
  }

  Future<void> _loadWorkout() async {
    final member = AuthService().currentMember;
    if (member == null) return;
    setState(() => _isLoading = true);

    final data = await ApiService().getWorkoutPlan(member.id);
    if (mounted) {
      setState(() {
        _plan = data;
        _isLoading = false;
      });
    }
  }

  void _toggleExercise(int index) {
    if (_plan == null || index >= _plan!.exercises.length) return;
    setState(() {
      _plan!.exercises[index].isCompleted = !_plan!.exercises[index].isCompleted;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: AppTheme.bgApp,
        body: Center(child: CircularProgressIndicator(color: AppTheme.primaryLimeDark)),
      );
    }

    final plan = _plan;
    if (plan == null) {
      return const Scaffold(
        backgroundColor: AppTheme.bgApp,
        body: Center(child: Text('No workout routine assigned yet.', style: TextStyle(color: AppTheme.textMuted))),
      );
    }

    final completedCount = plan.exercises.where((e) => e.isCompleted).length;
    final totalCount = plan.exercises.length;
    final progress = totalCount > 0 ? completedCount / totalCount : 0.0;

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Workout Routine'),
        actions: [
          IconButton(
            onPressed: _loadWorkout,
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLimeDark),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Weekly Day Split Horizontal Ribbon
            if (plan.weeklySplit.isNotEmpty) ...[
              SizedBox(
                height: 72,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: plan.weeklySplit.length,
                  separatorBuilder: (ctx, i) => const SizedBox(width: 8),
                  itemBuilder: (context, idx) {
                    final day = plan.weeklySplit[idx];
                    final isSelected = _selectedDayIndex == idx;
                    return InkWell(
                      onTap: () => setState(() => _selectedDayIndex = idx),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        width: 72,
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        decoration: BoxDecoration(
                          color: isSelected ? AppTheme.textDark : AppTheme.bgSurface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isSelected ? AppTheme.textDark : AppTheme.bgCardBorder,
                            width: 1,
                          ),
                          boxShadow: isSelected ? AppTheme.darkCardShadow : AppTheme.cardShadow,
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              day.day.substring(0, 3).toUpperCase(),
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                color: isSelected ? Colors.white : AppTheme.textDark,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: isSelected ? AppTheme.primaryLime : AppTheme.bgCardSubtle,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                day.status.toUpperCase(),
                                style: TextStyle(
                                  fontSize: 8,
                                  fontWeight: FontWeight.w900,
                                  color: isSelected ? AppTheme.textDark : AppTheme.textMuted,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 18),
            ],

            // Active Routine Card Header with Progress (Hero Dark Slate Card)
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: AppTheme.heroPassGradient,
                borderRadius: BorderRadius.circular(20),
                boxShadow: AppTheme.darkCardShadow,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        plan.routineName.toUpperCase(),
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w900,
                          color: AppTheme.primaryLime,
                          letterSpacing: 0.5,
                        ),
                      ),
                      Text(
                        '$completedCount / $totalCount Done',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  LinearProgressIndicator(
                    value: progress,
                    backgroundColor: Colors.white.withValues(alpha: 0.15),
                    valueColor: const AlwaysStoppedAnimation<Color>(AppTheme.primaryLime),
                    borderRadius: BorderRadius.circular(8),
                    minHeight: 7,
                  ),
                  if (plan.trainerNote.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.tips_and_updates_rounded, size: 16, color: AppTheme.accentAmber),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            plan.trainerNote,
                            style: TextStyle(fontSize: 11, color: Colors.white.withValues(alpha: 0.8)),
                          ),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Floating Rest Timer Bar
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.bgCardBorder),
                boxShadow: AppTheme.cardShadow,
              ),
              child: Row(
                children: [
                  const Icon(Icons.timer_rounded, color: AppTheme.accentCyan, size: 20),
                  const SizedBox(width: 8),
                  Text(
                    _timerSeconds > 0 ? 'Rest: $_timerSeconds s' : 'Rest Timer:',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppTheme.textDark),
                  ),
                  const Spacer(),
                  _buildRestChip('30s', 30),
                  const SizedBox(width: 6),
                  _buildRestChip('60s', 60),
                  const SizedBox(width: 6),
                  _buildRestChip('90s', 90),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Exercise List Header
            const Text(
              'EXERCISES IN THIS SESSION',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w900,
                letterSpacing: 1.2,
                color: AppTheme.textMuted,
              ),
            ),
            const SizedBox(height: 12),

            // Exercises
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: plan.exercises.length,
              separatorBuilder: (ctx, i) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final ex = plan.exercises[index];
                return InkWell(
                  onTap: () => _toggleExercise(index),
                  borderRadius: BorderRadius.circular(18),
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: ex.isCompleted
                          ? AppTheme.primaryLimeLight
                          : AppTheme.bgSurface,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: ex.isCompleted
                            ? AppTheme.primaryLimeDark.withValues(alpha: 0.5)
                            : AppTheme.bgCardBorder,
                      ),
                      boxShadow: AppTheme.cardShadow,
                    ),
                    child: Row(
                      children: [
                        // Completion Indicator Circle
                        Container(
                          width: 32,
                          height: 32,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: ex.isCompleted ? AppTheme.primaryLimeDark : AppTheme.bgCardSubtle,
                            border: Border.all(
                              color: ex.isCompleted ? AppTheme.primaryLimeDark : AppTheme.bgCardBorder,
                              width: 1.5,
                            ),
                          ),
                          child: Center(
                            child: ex.isCompleted
                                ? const Icon(Icons.check, size: 20, color: Colors.white)
                                : Text(
                                    '${index + 1}',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 12,
                                      color: AppTheme.textDark,
                                    ),
                                  ),
                          ),
                        ),
                        const SizedBox(width: 14),

                        // Exercise Details
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                ex.name,
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w800,
                                  color: AppTheme.textDark,
                                  decoration: ex.isCompleted ? TextDecoration.lineThrough : null,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: AppTheme.accentCyan.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      ex.target,
                                      style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.accentCyan),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    '${ex.sets} Sets × ${ex.reps} Reps',
                                    style: const TextStyle(fontSize: 11, color: AppTheme.textMuted, fontWeight: FontWeight.w600),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),

                        // Target Weight Badge
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                          decoration: BoxDecoration(
                            color: AppTheme.bgCardSubtle,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: AppTheme.bgCardBorder),
                          ),
                          child: Text(
                            ex.weight,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w900,
                              color: AppTheme.primaryLimeDeep,
                            ),
                          ),
                        ),
                      ],
                    ),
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

  Widget _buildRestChip(String label, int seconds) {
    return InkWell(
      onTap: () => _startRestTimer(seconds),
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        decoration: BoxDecoration(
          color: AppTheme.bgCard,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppTheme.bgCardBorder),
        ),
        child: Text(
          label,
          style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.accentCyan),
        ),
      ),
    );
  }
}

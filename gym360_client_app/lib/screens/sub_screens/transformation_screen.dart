import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../config/app_theme.dart';
import '../../models/transformation_models.dart';
import '../../services/api_service.dart';
import '../../services/auth_service.dart';

class TransformationScreen extends StatefulWidget {
  const TransformationScreen({super.key});

  @override
  State<TransformationScreen> createState() => _TransformationScreenState();
}

class _TransformationScreenState extends State<TransformationScreen> {
  final ImagePicker _picker = ImagePicker();
  TransformationData? _data;
  Uint8List? _localBeforeBytes;
  Uint8List? _localAfterBytes;
  bool _isLoading = true;
  double _splitPosition = 0.5; // for interactive slider (0.0 to 1.0)
  bool _isSplitMode = true;

  @override
  void initState() {
    super.initState();
    _loadTransformation();
  }

  Future<void> _loadTransformation() async {
    final member = AuthService().currentMember;
    final mId = member?.id ?? 'MEM-101';

    setState(() => _isLoading = true);
    final res = await ApiService().getTransformation(mId);
    if (mounted) {
      setState(() {
        _data = res;
        _isLoading = false;
      });
    }
  }

  Future<void> _pickAndUploadPhoto(String targetSlot) async {
    final member = AuthService().currentMember;
    final mId = member?.id ?? 'MEM-101';

    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      backgroundColor: AppTheme.bgSurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Upload ${targetSlot == 'before' ? 'Starting (Before)' : 'Current Progress (After)'} Photo',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppTheme.textDark),
              ),
              const SizedBox(height: 8),
              const Text(
                'Choose a front or profile posture photo in good lighting for maximum accuracy.',
                style: TextStyle(fontSize: 12, color: AppTheme.textMuted),
              ),
              const SizedBox(height: 20),
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryLimeLight,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Icon(Icons.camera_alt_rounded, color: AppTheme.primaryLimeDeep),
                ),
                title: const Text('Take New Photo (Camera)', style: TextStyle(fontWeight: FontWeight.bold)),
                onTap: () => Navigator.pop(ctx, ImageSource.camera),
              ),
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppTheme.accentCyan.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Icon(Icons.photo_library_rounded, color: AppTheme.accentCyan),
                ),
                title: const Text('Choose from Photo Gallery', style: TextStyle(fontWeight: FontWeight.bold)),
                onTap: () => Navigator.pop(ctx, ImageSource.gallery),
              ),
            ],
          ),
        ),
      ),
    );

    if (source == null) return;

    try {
      final XFile? image = await _picker.pickImage(
        source: source,
        maxWidth: 800,
        maxHeight: 1000,
        imageQuality: 70,
      );

      if (image != null) {
        final bytes = await image.readAsBytes();
        final base64Image = 'data:image/jpeg;base64,${base64Encode(bytes)}';

        if (!mounted) return;

        // Instant local display for instant visual confirmation
        setState(() {
          if (targetSlot == 'before') {
            _localBeforeBytes = bytes;
          } else {
            _localAfterBytes = bytes;
          }
        });

        // Prompt user for current weight for this photo
        double enteredWeight = targetSlot == 'before'
            ? (_data?.before.weight ?? 85.0)
            : (_data?.after.weight ?? 74.0);
        double enteredBodyFat = targetSlot == 'before'
            ? (_data?.before.bodyFat ?? 25.0)
            : (_data?.after.bodyFat ?? 15.0);

        await showDialog(
          context: context,
          builder: (ctx) {
            final weightCtrl = TextEditingController(text: enteredWeight.toString());
            final bfCtrl = TextEditingController(text: enteredBodyFat.toString());
            final notesCtrl = TextEditingController();

            return AlertDialog(
              backgroundColor: AppTheme.bgSurface,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
              title: Text(
                'Record ${targetSlot.toUpperCase()} Metrics',
                style: const TextStyle(fontWeight: FontWeight.bold, color: AppTheme.textDark),
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  TextField(
                    controller: weightCtrl,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Weight (kg)',
                      suffixText: 'kg',
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: bfCtrl,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Estimated Body Fat %',
                      suffixText: '%',
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: notesCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Notes / Milestone',
                      hintText: 'e.g. Completed 12-week hypertrophy block',
                    ),
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Cancel'),
                ),
                ElevatedButton(
                  onPressed: () {
                    enteredWeight = double.tryParse(weightCtrl.text) ?? enteredWeight;
                    enteredBodyFat = double.tryParse(bfCtrl.text) ?? enteredBodyFat;
                    Navigator.pop(ctx);
                  },
                  child: const Text('SAVE CHECK-IN'),
                ),
              ],
            );
          },
        );

        // Upload to API
        setState(() => _isLoading = true);
        final updated = await ApiService().uploadTransformation(
          memberId: mId,
          targetSlot: targetSlot,
          photoUrl: base64Image,
          weight: enteredWeight,
          bodyFat: enteredBodyFat,
          notes: 'Updated progress via Gym360 camera.',
        );

        if (mounted) {
          if (updated != null) {
            _data = updated;
          } else if (_data != null) {
            // Local update fallback if server was slow
            final current = _data!;
            final entry = TransformationPhotoEntry(
              photoUrl: base64Image,
              date: DateTime.now().toIso8601String().split('T')[0],
              weight: enteredWeight,
              bodyFat: enteredBodyFat,
              notes: 'Updated progress via Gym360 camera.',
            );
            if (targetSlot == 'before') {
              _data = TransformationData(
                memberId: current.memberId,
                before: entry,
                after: current.after,
                timeline: current.timeline,
                stats: TransformationStats(
                  weightLost: double.parse((entry.weight - current.after.weight).toStringAsFixed(1)),
                  bodyFatReduced: double.parse((entry.bodyFat - current.after.bodyFat).toStringAsFixed(1)),
                  weeksTrained: current.stats.weeksTrained,
                  gymWorkoutsCompleted: current.stats.gymWorkoutsCompleted,
                ),
              );
            } else {
              _data = TransformationData(
                memberId: current.memberId,
                before: current.before,
                after: entry,
                timeline: [
                  TransformationTimelineEntry(
                    id: 'TRANS-${DateTime.now().millisecondsSinceEpoch}',
                    date: entry.date,
                    phase: 'Latest Check-in',
                    weight: entry.weight,
                    bodyFat: entry.bodyFat,
                    photoUrl: entry.photoUrl,
                    notes: entry.notes,
                  ),
                  ...current.timeline,
                ],
                stats: TransformationStats(
                  weightLost: double.parse((current.before.weight - entry.weight).toStringAsFixed(1)),
                  bodyFatReduced: double.parse((current.before.bodyFat - entry.bodyFat).toStringAsFixed(1)),
                  weeksTrained: current.stats.weeksTrained,
                  gymWorkoutsCompleted: current.stats.gymWorkoutsCompleted + 1,
                ),
              );
            }
          }

          setState(() => _isLoading = false);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Updated ${targetSlot == 'before' ? 'Before' : 'After'} photo successfully!'),
              backgroundColor: AppTheme.primaryLimeDark,
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('[Transformation] Error picking photo: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Could not load photo: $e'),
            backgroundColor: AppTheme.accentRose,
          ),
        );
      }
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

    final data = _data;
    if (data == null) {
      return const Scaffold(
        backgroundColor: AppTheme.bgApp,
        body: Center(child: Text('No transformation data found.')),
      );
    }

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('Before & After Transformation'),
        actions: [
          IconButton(
            onPressed: () => setState(() => _isSplitMode = !_isSplitMode),
            icon: Icon(
              _isSplitMode ? Icons.view_column_rounded : Icons.compare_rounded,
              color: AppTheme.primaryLimeDark,
            ),
            tooltip: _isSplitMode ? 'Side by Side View' : 'Interactive Split Slider',
          ),
          IconButton(
            onPressed: _loadTransformation,
            icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLimeDark),
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Mode Toggle Header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'PHYSIQUE PROGRESSION',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.0,
                        color: AppTheme.textMuted,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      _isSplitMode ? 'Interactive Comparison Slider' : 'Side-by-Side Breakdown',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w900,
                        color: AppTheme.textDark,
                      ),
                    ),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryLimeLight,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.fitness_center_rounded, size: 14, color: AppTheme.primaryLimeDeep),
                      const SizedBox(width: 4),
                      Text(
                        '-${data.stats.weightLost} kg',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w900,
                          color: AppTheme.primaryLimeDeep,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            // Main Visual Comparison View
            if (_isSplitMode) ...[
              // Interactive Split Slider View
              Container(
                width: double.infinity,
                height: 380,
                decoration: BoxDecoration(
                  color: AppTheme.bgDarkCard,
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: AppTheme.bgCardBorder),
                  boxShadow: AppTheme.darkCardShadow,
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(24),
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      final width = constraints.maxWidth;
                      final height = constraints.maxHeight;

                      return Stack(
                        children: [
                          // Base Layer: AFTER Image (Revealed on Right)
                          Positioned.fill(
                            child: _buildAfterImage(data),
                          ),

                          // Top Layer: BEFORE Image (Clipped by slider from Left)
                          Positioned(
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: width * _splitPosition,
                            child: ClipRect(
                              child: OverflowBox(
                                alignment: Alignment.centerLeft,
                                minWidth: width,
                                maxWidth: width,
                                minHeight: height,
                                maxHeight: height,
                                child: _buildBeforeImage(data),
                              ),
                            ),
                          ),

                          // Divider Line
                          Positioned(
                            left: (width * _splitPosition) - 1.5,
                            top: 0,
                            bottom: 0,
                            child: Container(
                              width: 3,
                              color: AppTheme.primaryLime,
                              child: Center(
                                child: Container(
                                  width: 32,
                                  height: 32,
                                  decoration: BoxDecoration(
                                    color: AppTheme.primaryLime,
                                    shape: BoxShape.circle,
                                    boxShadow: [
                                      BoxShadow(
                                        color: Colors.black.withValues(alpha: 0.4),
                                        blurRadius: 10,
                                      ),
                                    ],
                                  ),
                                  child: const Icon(
                                    Icons.compare_arrows_rounded,
                                    color: AppTheme.textDark,
                                    size: 18,
                                  ),
                                ),
                              ),
                            ),
                          ),

                          // Top Labels (Before / After)
                          Positioned(
                            top: 14,
                            left: 14,
                            child: _buildBadge('BEFORE (${data.before.weight}kg)', AppTheme.accentRose),
                          ),
                          Positioned(
                            top: 14,
                            right: 14,
                            child: _buildBadge('AFTER (${data.after.weight}kg)', AppTheme.primaryLimeDark),
                          ),

                          // Bottom Prompt
                          Positioned(
                            bottom: 12,
                            left: 0,
                            right: 0,
                            child: Center(
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                                decoration: BoxDecoration(
                                  color: Colors.black.withValues(alpha: 0.65),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: const Text(
                                  '👈 Drag slider left / right to compare 👉',
                                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
                                ),
                              ),
                            ),
                          ),

                          // Gesture detector covering the slider width
                          GestureDetector(
                            behavior: HitTestBehavior.translucent,
                            onHorizontalDragUpdate: (details) {
                              setState(() {
                                _splitPosition = (_splitPosition + details.delta.dx / width).clamp(0.05, 0.95);
                              });
                            },
                          ),
                        ],
                      );
                    },
                  ),
                ),
              ),
            ] else ...[
              // Side-by-Side Card View
              Row(
                children: [
                  Expanded(
                    child: _buildPhotoCard(
                      title: 'BEFORE',
                      entry: data.before,
                      color: AppTheme.accentRose,
                      onUpload: () => _pickAndUploadPhoto('before'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildPhotoCard(
                      title: 'CURRENT (AFTER)',
                      entry: data.after,
                      color: AppTheme.primaryLimeDark,
                      onUpload: () => _pickAndUploadPhoto('after'),
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 16),

            // Quick Upload Buttons
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.bgSurface,
                      foregroundColor: AppTheme.textDark,
                      side: const BorderSide(color: AppTheme.bgCardBorder),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                    onPressed: () => _pickAndUploadPhoto('before'),
                    icon: const Icon(Icons.history_rounded, size: 18),
                    label: const Text('CHANGE BEFORE', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primaryLime,
                      foregroundColor: AppTheme.textDark,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                    onPressed: () => _pickAndUploadPhoto('after'),
                    icon: const Icon(Icons.add_a_photo_rounded, size: 18),
                    label: const Text('NEW AFTER PHOTO', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 22),

            // Transformation Summary Metrics (White Card)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: AppTheme.bgCardBorder),
                boxShadow: AppTheme.cardShadow,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'PROGRESS SUMMARY METRICS',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                      color: AppTheme.textMuted,
                      letterSpacing: 1.0,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: _buildMetricTile(
                          'Weight Lost',
                          '-${data.stats.weightLost} kg',
                          Icons.arrow_downward_rounded,
                          AppTheme.accentEmerald,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _buildMetricTile(
                          'Body Fat Cut',
                          '-${data.stats.bodyFatReduced}%',
                          Icons.local_fire_department_rounded,
                          AppTheme.accentAmber,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: _buildMetricTile(
                          'Consistency',
                          '${data.stats.weeksTrained} Weeks',
                          Icons.calendar_today_rounded,
                          AppTheme.accentCyan,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _buildMetricTile(
                          'Workouts',
                          '${data.stats.gymWorkoutsCompleted} Logs',
                          Icons.fitness_center_rounded,
                          AppTheme.primaryLimeDark,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Check-in Timeline Header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'CHECK-IN TIMELINE HISTORY',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.textMuted,
                    letterSpacing: 1.0,
                  ),
                ),
                Text(
                  '${data.timeline.length} Milestones',
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppTheme.primaryLimeDark),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Timeline List
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: data.timeline.length,
              separatorBuilder: (ctx, i) => const SizedBox(height: 10),
              itemBuilder: (ctx, idx) {
                final entry = data.timeline[idx];
                return Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.bgSurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppTheme.bgCardBorder),
                    boxShadow: AppTheme.cardShadow,
                  ),
                  child: Row(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: SizedBox(
                          width: 58,
                          height: 58,
                          child: _buildImageWidget(entry.photoUrl),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              entry.phase,
                              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppTheme.textDark),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'Date: ${entry.date} • ${entry.notes}',
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontSize: 11, color: AppTheme.textMuted),
                            ),
                          ],
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            '${entry.weight} kg',
                            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: AppTheme.primaryLimeDark),
                          ),
                          Text(
                            '${entry.bodyFat}% BF',
                            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.textMuted),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
            const SizedBox(height: 30),
          ],
        ),
      ),
    );
  }

  Widget _buildBadge(String text, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: Colors.black.withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color, width: 1.2),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w900,
          color: color,
        ),
      ),
    );
  }

  Widget _buildPhotoCard({
    required String title,
    required TransformationPhotoEntry entry,
    required Color color,
    required VoidCallback onUpload,
  }) {
    return Container(
      padding: const EdgeInsets.all(12),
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
              Text(title, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w900, color: color)),
              IconButton(
                visualDensity: VisualDensity.compact,
                padding: EdgeInsets.zero,
                icon: const Icon(Icons.camera_alt_outlined, size: 18, color: AppTheme.primaryLimeDark),
                onPressed: onUpload,
              ),
            ],
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(14),
            child: SizedBox(
              height: 200,
              width: double.infinity,
              child: _data != null
                  ? (title.contains('BEFORE') ? _buildBeforeImage(_data!) : _buildAfterImage(_data!))
                  : _buildImageWidget(entry.photoUrl),
            ),
          ),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('${entry.weight} kg', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: AppTheme.textDark)),
              Text('${entry.bodyFat}% BF', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: color)),
            ],
          ),
          Text(entry.date, style: const TextStyle(fontSize: 10, color: AppTheme.textMuted)),
        ],
      ),
    );
  }

  Widget _buildMetricTile(String label, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withValues(alpha: 0.2)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: color, size: 18),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.textMuted)),
                const SizedBox(height: 2),
                Text(value, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: color)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBeforeImage(TransformationData data) {
    if (_localBeforeBytes != null) {
      return Image.memory(_localBeforeBytes!, fit: BoxFit.cover);
    }
    return _buildImageWidget(data.before.photoUrl);
  }

  Widget _buildAfterImage(TransformationData data) {
    if (_localAfterBytes != null) {
      return Image.memory(_localAfterBytes!, fit: BoxFit.cover);
    }
    return _buildImageWidget(data.after.photoUrl);
  }

  Widget _buildImageWidget(String url) {
    if (url.startsWith('data:image')) {
      try {
        final commaIdx = url.indexOf(',');
        final base64Content = commaIdx != -1 ? url.substring(commaIdx + 1) : url;
        final clean = base64Content.replaceAll(RegExp(r'\s+'), '');
        final bytes = base64Decode(clean);
        return Image.memory(
          bytes,
          fit: BoxFit.cover,
          errorBuilder: (ctx, err, stack) => _buildPlaceholder(),
        );
      } catch (e) {
        debugPrint('[ImageWidget] Base64 decode error: $e');
        return _buildPlaceholder();
      }
    }
    if (url.isEmpty) {
      return _buildPlaceholder();
    }
    return Image.network(
      url,
      fit: BoxFit.cover,
      errorBuilder: (ctx, err, stack) => _buildPlaceholder(),
    );
  }

  Widget _buildPlaceholder() {
    return Container(
      color: const Color(0xFFF1F5F9),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.photo_camera_rounded, size: 36, color: AppTheme.textMuted.withValues(alpha: 0.5)),
            const SizedBox(height: 6),
            const Text(
              'No photo available',
              style: TextStyle(fontSize: 11, color: AppTheme.textMuted, fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }
}

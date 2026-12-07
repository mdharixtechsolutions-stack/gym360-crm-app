import 'package:flutter/material.dart';
import '../config/app_theme.dart';
import '../config/api_config.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import 'main_layout.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _phoneController = TextEditingController(text: '9988776655');
  final _pinController = TextEditingController(text: '1234');
  bool _isLoading = false;
  bool _obscurePin = true;
  String? _errorMessage;
  bool _useLiveServer = true;

  final List<Map<String, String>> _demoMembers = [
    {
      'name': 'Raavan',
      'phone': '9988776655',
      'pin': '1234',
      'plan': 'Combo Plan',
      'tag': 'Demo 1',
    },
    {
      'name': 'Rahul Sharma',
      'phone': '9876543210',
      'pin': '1234',
      'plan': 'Annual Elite Pro',
      'tag': 'Demo 2',
    },
    {
      'name': 'Ananya Iyer',
      'phone': '9444098765',
      'pin': '1234',
      'plan': 'Quarterly Fitness',
      'tag': 'Demo 3',
    },
  ];

  @override
  void dispose() {
    _phoneController.dispose();
    _pinController.dispose();
    super.dispose();
  }

  void _handleQuickFill(Map<String, String> item) {
    setState(() {
      _phoneController.text = item['phone']!;
      _pinController.text = item['pin']!;
      _errorMessage = null;
    });
  }

  Future<void> _handleLogin() async {
    final phone = _phoneController.text.trim();
    final pin = _pinController.text.trim();

    if (phone.isEmpty) {
      setState(() => _errorMessage = 'Please enter your registered phone number');
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    // Update server mode
    ApiConfig.setServerMode(useLive: _useLiveServer);

    final result = await ApiService().login(phone: phone, pin: pin);

    if (!mounted) return;

    if (result['success'] == true && result['member'] != null) {
      await AuthService().saveSession(result['member']);

      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const MainLayout()),
      );
    } else {
      setState(() {
        _isLoading = false;
        _errorMessage = result['message'] ?? 'Login failed. Please check credentials.';
      });
    }
  }

  void _showServerSettings() {
    final customUrlController = TextEditingController(text: ApiConfig.baseUrl);
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.bgSurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Backend Server Target',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: AppTheme.textDark,
                        ),
                      ),
                      IconButton(
                        onPressed: () => Navigator.pop(ctx),
                        icon: const Icon(Icons.close_rounded, color: AppTheme.textMuted),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SwitchListTile(
                    title: const Text('Use Live Production Server', style: TextStyle(color: AppTheme.textDark, fontWeight: FontWeight.bold)),
                    subtitle: Text(
                      ApiConfig.liveBaseUrl,
                      style: const TextStyle(fontSize: 12, color: AppTheme.textMuted),
                    ),
                    value: _useLiveServer,
                    activeThumbColor: AppTheme.primaryLime,
                    onChanged: (val) {
                      setModalState(() => _useLiveServer = val);
                      setState(() => _useLiveServer = val);
                    },
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: customUrlController,
                    style: const TextStyle(color: AppTheme.textDark, fontSize: 14),
                    decoration: InputDecoration(
                      labelText: 'Custom API URL',
                      labelStyle: const TextStyle(color: AppTheme.textMuted),
                      hintText: 'http://192.168.1.5:5173/api',
                      hintStyle: TextStyle(color: AppTheme.textMuted.withValues(alpha: 0.5)),
                      filled: true,
                      fillColor: AppTheme.bgCard,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(color: AppTheme.bgCardBorder),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        if (!_useLiveServer && customUrlController.text.trim().isNotEmpty) {
                          ApiConfig.setServerMode(customUrl: customUrlController.text.trim());
                        } else {
                          ApiConfig.setServerMode(useLive: _useLiveServer);
                        }
                        Navigator.pop(ctx);
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('Target set to: ${ApiConfig.baseUrl}'),
                            backgroundColor: AppTheme.primaryLimeDark,
                          ),
                        );
                      },
                      child: const Text('Save & Apply'),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 20.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Top Header Branding
                Center(
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppTheme.primaryLime,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: AppTheme.primaryLimeDark.withValues(alpha: 0.25),
                          blurRadius: 20,
                          offset: const Offset(0, 6),
                        ),
                      ],
                    ),
                    child: const Icon(
                      Icons.fitness_center_rounded,
                      size: 38,
                      color: AppTheme.textDark,
                    ),
                  ),
                ),
                const SizedBox(height: 18),

                // Title Matching Website Header
                RichText(
                  textAlign: TextAlign.center,
                  text: const TextSpan(
                    style: TextStyle(
                      fontSize: 28,
                      fontWeight: FontWeight.w900,
                      letterSpacing: -0.5,
                      color: AppTheme.textDark,
                    ),
                    children: [
                      TextSpan(text: 'GYM'),
                      TextSpan(
                        text: '360',
                        style: TextStyle(color: AppTheme.primaryLimeDark),
                      ),
                      TextSpan(
                        text: ' CONNECT',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppTheme.textMuted),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Member & Athlete Digital Access Portal',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppTheme.textMuted,
                  ),
                ),
                const SizedBox(height: 28),

                // Error Banner
                if (_errorMessage != null) ...[
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    decoration: BoxDecoration(
                      color: AppTheme.accentRose.withValues(alpha: 0.1),
                      border: Border.all(color: AppTheme.accentRose.withValues(alpha: 0.3)),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.error_outline_rounded, color: AppTheme.accentRose, size: 20),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            _errorMessage!,
                            style: const TextStyle(
                              color: AppTheme.accentRose,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                ],

                // Main Authentication Card
                Container(
                  padding: const EdgeInsets.all(22),
                  decoration: BoxDecoration(
                    color: AppTheme.bgSurface,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: AppTheme.bgCardBorder),
                    boxShadow: AppTheme.cardShadow,
                  ),
                  child: Column(
                    children: [
                      // Phone Input Field
                      Container(
                        decoration: BoxDecoration(
                          color: AppTheme.bgCardSubtle,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppTheme.bgCardBorder),
                        ),
                        child: TextField(
                          controller: _phoneController,
                          keyboardType: TextInputType.phone,
                          style: const TextStyle(color: AppTheme.textDark, fontSize: 16, fontWeight: FontWeight.w700),
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.phone_iphone_rounded, color: AppTheme.primaryLimeDark),
                            hintText: 'e.g. 9988776655',
                            hintStyle: TextStyle(color: AppTheme.textSubtle.withValues(alpha: 0.8), fontSize: 14),
                            labelText: 'Phone Number',
                            labelStyle: const TextStyle(color: AppTheme.textMuted, fontSize: 13, fontWeight: FontWeight.w600),
                            border: InputBorder.none,
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // PIN Input Field
                      Container(
                        decoration: BoxDecoration(
                          color: AppTheme.bgCardSubtle,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppTheme.bgCardBorder),
                        ),
                        child: TextField(
                          controller: _pinController,
                          obscureText: _obscurePin,
                          keyboardType: TextInputType.number,
                          style: const TextStyle(color: AppTheme.textDark, fontSize: 16, fontWeight: FontWeight.w700),
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.lock_outline_rounded, color: AppTheme.primaryLimeDark),
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePin ? Icons.visibility_off_rounded : Icons.visibility_rounded,
                                color: AppTheme.textMuted,
                              ),
                              onPressed: () => setState(() => _obscurePin = !_obscurePin),
                            ),
                            hintText: 'Default PIN is 1234',
                            hintStyle: TextStyle(color: AppTheme.textSubtle.withValues(alpha: 0.8), fontSize: 14),
                            labelText: 'PIN / Password',
                            labelStyle: const TextStyle(color: AppTheme.textMuted, fontSize: 13, fontWeight: FontWeight.w600),
                            border: InputBorder.none,
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          ),
                        ),
                      ),
                      const SizedBox(height: 20),

                      // Submit Button
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _isLoading ? null : _handleLogin,
                          style: ElevatedButton.styleFrom(
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            backgroundColor: AppTheme.primaryLime,
                            foregroundColor: AppTheme.textDark,
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16),
                            ),
                          ),
                          child: _isLoading
                              ? const SizedBox(
                                  height: 22,
                                  width: 22,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2.5,
                                    valueColor: AlwaysStoppedAnimation<Color>(AppTheme.textDark),
                                  ),
                                )
                              : const Text(
                                  'ENTER GYM360 PASS',
                                  style: TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: 0.5,
                                    color: AppTheme.textDark,
                                  ),
                                ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 28),

                // Quick Demo Preset Chips
                const Text(
                  'QUICK DEMO ATHLETE LOGINS',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 1.2,
                    color: AppTheme.textMuted,
                  ),
                ),
                const SizedBox(height: 10),

                ..._demoMembers.map((item) {
                  final isSelected = _phoneController.text == item['phone'];
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8.0),
                    child: InkWell(
                      onTap: () => _handleQuickFill(item),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                        decoration: BoxDecoration(
                          color: isSelected ? AppTheme.primaryLimeLight : AppTheme.bgSurface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isSelected ? AppTheme.primaryLimeDark : AppTheme.bgCardBorder,
                            width: isSelected ? 1.5 : 1,
                          ),
                          boxShadow: isSelected ? [] : AppTheme.cardShadow,
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                CircleAvatar(
                                  radius: 17,
                                  backgroundColor: isSelected ? AppTheme.primaryLimeDark : AppTheme.bgCardSubtle,
                                  child: Text(
                                    item['name']![0],
                                    style: TextStyle(
                                      fontWeight: FontWeight.w900,
                                      color: isSelected ? Colors.white : AppTheme.textDark,
                                      fontSize: 13,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item['name']!,
                                      style: const TextStyle(
                                        color: AppTheme.textDark,
                                        fontWeight: FontWeight.w800,
                                        fontSize: 13,
                                      ),
                                    ),
                                    Text(
                                      '${item['phone']} • ${item['plan']}',
                                      style: const TextStyle(
                                        color: AppTheme.textMuted,
                                        fontSize: 11,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                              decoration: BoxDecoration(
                                color: isSelected ? Colors.white : AppTheme.primaryLimeLight,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                item['tag']!,
                                style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w900,
                                  color: AppTheme.primaryLimeDeep,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }),

                const SizedBox(height: 24),

                // Server Target Settings Button
                Center(
                  child: TextButton.icon(
                    onPressed: _showServerSettings,
                    icon: const Icon(Icons.dns_rounded, size: 16, color: AppTheme.textMuted),
                    label: Text(
                      'Server: ${_useLiveServer ? "Live Cloud (gym360.harixtechsolutions.com)" : "Custom Host"}',
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppTheme.textMuted,
                        decoration: TextDecoration.underline,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import '../../config/app_theme.dart';
import '../../services/api_service.dart';

class ChatMessage {
  final String text;
  final bool isUser;
  final DateTime time;

  ChatMessage({required this.text, required this.isUser, required this.time});
}

class AICoachScreen extends StatefulWidget {
  final String goal;
  final double weight;

  const AICoachScreen({
    super.key,
    required this.goal,
    required this.weight,
  });

  @override
  State<AICoachScreen> createState() => _AICoachScreenState();
}

class _AICoachScreenState extends State<AICoachScreen> {
  final _messageController = TextEditingController();
  final List<ChatMessage> _messages = [];
  bool _isLoading = false;

  final List<String> _quickPrompts = [
    'How much protein should I eat daily?',
    'Best exercises for hypertrophy?',
    'Should I take Creatine before or after workout?',
    'How to break a plateau on Bench Press?',
  ];

  @override
  void initState() {
    super.initState();
    _messages.add(
      ChatMessage(
        text: 'Hello! I am your Gym360 AI Fitness Coach. I see your goal is "${widget.goal}". Ask me anything about workout form, recovery, macros, or supplements!',
        isUser: false,
        time: DateTime.now(),
      ),
    );
  }

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  Future<void> _sendMessage(String text) async {
    final clean = text.trim();
    if (clean.isEmpty) return;

    _messageController.clear();
    setState(() {
      _messages.add(ChatMessage(text: clean, isUser: true, time: DateTime.now()));
      _isLoading = true;
    });

    final answer = await ApiService().askAICoach(
      question: clean,
      goal: widget.goal,
      weight: widget.weight,
    );

    if (mounted) {
      setState(() {
        _messages.add(ChatMessage(text: answer, isUser: false, time: DateTime.now()));
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: AppTheme.accentPurple.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.smart_toy_rounded, color: AppTheme.accentPurple, size: 20),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('AI Fitness Coach', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppTheme.textDark)),
                Text('Powered by Gym360 Intelligence', style: TextStyle(fontSize: 10, color: AppTheme.textMuted)),
              ],
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Quick Prompts Ribbon
          Container(
            height: 48,
            padding: const EdgeInsets.symmetric(vertical: 6),
            color: AppTheme.bgSurface,
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              scrollDirection: Axis.horizontal,
              itemCount: _quickPrompts.length,
              separatorBuilder: (ctx, i) => const SizedBox(width: 8),
              itemBuilder: (ctx, idx) {
                final p = _quickPrompts[idx];
                return ActionChip(
                  label: Text(p, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppTheme.primaryLimeDeep)),
                  backgroundColor: AppTheme.primaryLimeLight,
                  side: BorderSide(color: AppTheme.primaryLimeDark.withValues(alpha: 0.3)),
                  onPressed: () => _sendMessage(p),
                );
              },
            ),
          ),

          // Chat Messages View
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final msg = _messages[index];
                return Align(
                  alignment: msg.isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.78),
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    decoration: BoxDecoration(
                      color: msg.isUser ? AppTheme.primaryLime : AppTheme.bgSurface,
                      borderRadius: BorderRadius.circular(18).copyWith(
                        bottomRight: msg.isUser ? const Radius.circular(0) : const Radius.circular(18),
                        bottomLeft: !msg.isUser ? const Radius.circular(0) : const Radius.circular(18),
                      ),
                      border: !msg.isUser ? Border.all(color: AppTheme.bgCardBorder) : null,
                      boxShadow: msg.isUser ? null : AppTheme.cardShadow,
                    ),
                    child: Text(
                      msg.text,
                      style: TextStyle(
                        fontSize: 13,
                        color: AppTheme.textDark,
                        fontWeight: msg.isUser ? FontWeight.w700 : FontWeight.w400,
                        height: 1.4,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),

          if (_isLoading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 8),
              child: SizedBox(
                height: 20,
                width: 20,
                child: CircularProgressIndicator(strokeWidth: 2, color: AppTheme.primaryLimeDark),
              ),
            ),

          // Message Input Field
          Container(
            padding: const EdgeInsets.all(12),
            decoration: const BoxDecoration(
              color: AppTheme.bgSurface,
              border: Border(top: BorderSide(color: AppTheme.bgCardBorder)),
            ),
            child: SafeArea(
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _messageController,
                      style: const TextStyle(color: AppTheme.textDark, fontSize: 14),
                      decoration: InputDecoration(
                        hintText: 'Ask fitness / diet question...',
                        hintStyle: TextStyle(color: AppTheme.textMuted.withValues(alpha: 0.8), fontSize: 13),
                        filled: true,
                        fillColor: AppTheme.bgApp,
                        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(24),
                          borderSide: const BorderSide(color: AppTheme.bgCardBorder),
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(24),
                          borderSide: const BorderSide(color: AppTheme.bgCardBorder),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(24),
                          borderSide: const BorderSide(color: AppTheme.primaryLimeDark, width: 1.5),
                        ),
                      ),
                      onSubmitted: _sendMessage,
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    onPressed: () => _sendMessage(_messageController.text),
                    icon: const Icon(Icons.send_rounded, color: Colors.white),
                    style: IconButton.styleFrom(
                      backgroundColor: AppTheme.primaryLimeDark,
                      padding: const EdgeInsets.all(12),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

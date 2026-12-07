import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  // Brand Color Palette (Synchronized with Gym360 Web ERP)
  static const Color primaryLime = Color(0xFF84CC16);       // Tailwind Lime-500
  static const Color primaryLimeDark = Color(0xFF65A30D);   // Tailwind Lime-600
  static const Color primaryLimeLight = Color(0xFFECFCCB);  // Tailwind Lime-100
  static const Color primaryLimeDeep = Color(0xFF365314);   // Tailwind Lime-950

  static const Color accentCyan = Color(0xFF06B6D4);        // Cyan-500
  static const Color accentPurple = Color(0xFF8B5CF6);      // Purple-500
  static const Color accentRose = Color(0xFFF43F5E);        // Rose-500
  static const Color accentEmerald = Color(0xFF10B981);     // Emerald-500
  static const Color accentAmber = Color(0xFFF59E0B);       // Amber-500

  // Background & Surface (Clean Modern Light Theme matching Website)
  static const Color bgApp = Color(0xFFF8FAFC);             // Slate-50 (Web Background)
  static const Color bgSurface = Colors.white;              // Pure White
  static const Color bgCard = Colors.white;                 // Card Surface
  static const Color bgCardBorder = Color(0xFFE2E8F0);       // Slate-200 (Web Card Borders)
  static const Color bgCardSubtle = Color(0xFFF1F5F9);       // Slate-100

  // Dark Slate Contrast Elements (Matching Web Admin Topbars, Dark Passes & Hero Cards)
  static const Color bgDarkCard = Color(0xFF0F172A);         // Slate-900
  static const Color bgDarkCardSecondary = Color(0xFF1E293B);// Slate-800
  static const Color bgDarkCardBorder = Color(0xFF334155);   // Slate-700

  // Typography Colors
  static const Color textDark = Color(0xFF0F172A);          // Slate-900 (Main Headings)
  static const Color textBody = Color(0xFF334155);          // Slate-700 (Body Text)
  static const Color textMuted = Color(0xFF64748B);         // Slate-500 (Subtitles / Captions)
  static const Color textSubtle = Color(0xFF94A3B8);        // Slate-400 (Placeholders)
  static const Color textLight = Color(0xFFF8FAFC);         // Slate-50 (On Dark Cards)

  // Shadows
  static const List<BoxShadow> cardShadow = [
    BoxShadow(
      color: Color(0x080F172A),
      blurRadius: 10,
      offset: Offset(0, 3),
    ),
  ];

  static const List<BoxShadow> darkCardShadow = [
    BoxShadow(
      color: Color(0x260F172A),
      blurRadius: 20,
      offset: Offset(0, 8),
    ),
  ];

  // Gradients
  static const LinearGradient heroPassGradient = LinearGradient(
    colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient limeGradient = LinearGradient(
    colors: [Color(0xFF84CC16), Color(0xFF65A30D)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: bgApp,
      primaryColor: primaryLimeDark,
      colorScheme: const ColorScheme.light(
        primary: primaryLimeDark,
        secondary: accentCyan,
        surface: bgSurface,
        error: accentRose,
        onPrimary: Colors.white,
        onSurface: textDark,
      ),
      textTheme: GoogleFonts.interTextTheme(
        ThemeData.light().textTheme,
      ).apply(
        bodyColor: textBody,
        displayColor: textDark,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: bgSurface,
        foregroundColor: textDark,
        elevation: 0,
        scrolledUnderElevation: 1,
        shadowColor: bgCardBorder,
        centerTitle: false,
        iconTheme: const IconThemeData(color: textDark),
        titleTextStyle: GoogleFonts.inter(
          color: textDark,
          fontSize: 18,
          fontWeight: FontWeight.w900,
          letterSpacing: -0.5,
        ),
      ),
      cardTheme: CardThemeData(
        color: bgCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: bgCardBorder, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryLime,
          foregroundColor: textDark,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          textStyle: GoogleFonts.inter(
            fontSize: 15,
            fontWeight: FontWeight.w900,
            letterSpacing: 0.2,
          ),
        ),
      ),
    );
  }
}

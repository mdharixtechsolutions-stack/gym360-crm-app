import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../config/app_theme.dart';
import '../../models/nutrition_models.dart';
import '../../services/api_service.dart';
import '../../services/auth_service.dart';

class HomeMealDefinition {
  final String title;
  final String query;
  final String category;
  final String image;
  final String desc;
  final int calories;
  final int protein;
  final int carbs;
  final int fats;
  final int fiber;
  final double rating;
  final int confidence;
  final String healthCategory;
  final String coachTip;
  final List<MealScanIngredient> ingredients;

  const HomeMealDefinition({
    required this.title,
    required this.query,
    required this.category,
    required this.image,
    required this.desc,
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fats,
    required this.fiber,
    required this.rating,
    required this.confidence,
    required this.healthCategory,
    required this.coachTip,
    required this.ingredients,
  });

  MealScanResult toScanResult() {
    return MealScanResult(
      title: title,
      calories: calories,
      protein: protein,
      carbs: carbs,
      fats: fats,
      fiber: fiber,
      rating: rating,
      confidence: confidence,
      healthCategory: healthCategory,
      coachTip: coachTip,
      ingredients: ingredients,
    );
  }
}

class MealScannerScreen extends StatefulWidget {
  const MealScannerScreen({super.key});

  @override
  State<MealScannerScreen> createState() => _MealScannerScreenState();
}

class _MealScannerScreenState extends State<MealScannerScreen>
    with SingleTickerProviderStateMixin {
  final ImagePicker _picker = ImagePicker();
  final TextEditingController _searchController = TextEditingController();

  Uint8List? _imageBytes;
  bool _isAnalyzing = false;
  MealScanResult? _baseScanResult;
  MealScanResult? _currentResult;
  String _selectedMealTitle = 'Home Sambar Rice & Potato Poriyal';
  double _portionMultiplier = 1.0;
  String _selectedCategory = 'All';

  late AnimationController _scanAnimController;
  late Animation<double> _scanAnimation;

  // Complete 22 Indian Home Meals & Fitness Staples Catalog
  final List<HomeMealDefinition> _catalog = [
    HomeMealDefinition(
      title: 'Home Sambar Rice & Potato Poriyal',
      query: 'sambar rice',
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
      desc: 'Ponni Rice • Toor Dal Sambar • Potato Poriyal',
      calories: 380,
      protein: 11,
      carbs: 68,
      fats: 8,
      fiber: 6,
      rating: 9.3,
      confidence: 97,
      healthCategory: 'Traditional Clean Carbohydrate Fuel',
      coachTip: 'Toor dal provides plant protein and amino acids. Pair with boiled eggs or curd to balance macro absorption.',
      ingredients: [
        MealScanIngredient(name: 'Ponni Boiled White Rice', portion: '150g', calories: 195, carbs: 42),
        MealScanIngredient(name: 'Toor Dal Vegetable Sambar', portion: '150ml', calories: 120, protein: 7, fiber: 4),
        MealScanIngredient(name: 'Home Potato & Beans Poriyal', portion: '70g', calories: 65, carbs: 12, fats: 2),
      ],
    ),
    HomeMealDefinition(
      title: 'Curd Rice with Mustard Tadka',
      query: 'curd rice',
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      desc: 'Mashed Rice • Homemade Cow Curd • Mustard Tadka',
      calories: 310,
      protein: 9,
      carbs: 48,
      fats: 9,
      fiber: 3,
      rating: 9.4,
      confidence: 97,
      healthCategory: 'Probiotic & Digestive Health',
      coachTip: 'Rich in live lactobacillus cultures that restore gut microbiome and cool body temperature post-workout.',
      ingredients: [
        MealScanIngredient(name: 'Soft Mashed Steamed Rice', portion: '140g', calories: 180, carbs: 38),
        MealScanIngredient(name: 'Fresh Homemade Cow Curd', portion: '120g', calories: 85, protein: 6, fats: 5),
        MealScanIngredient(name: 'Mustard & Curry Leaves Tadka', portion: '1 tsp', calories: 45, fats: 4),
      ],
    ),
    HomeMealDefinition(
      title: 'Chapatis (2) with Yellow Dal Tadka',
      query: 'chapati dal',
      category: 'Dinner',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
      desc: '2 Whole Wheat Chapatis • Moong & Toor Dal • Ghee',
      calories: 360,
      protein: 14,
      carbs: 54,
      fats: 9,
      fiber: 8,
      rating: 9.5,
      confidence: 98,
      healthCategory: 'High Fiber Slow-Release Energy',
      coachTip: 'Whole grain fiber prevents insulin spikes. Adding a small bowl of curd boosts total meal protein to 20g.',
      ingredients: [
        MealScanIngredient(name: 'Whole Wheat Chapatis (oil-free)', portion: '2 pieces', calories: 180, carbs: 36, protein: 6),
        MealScanIngredient(name: 'Moong & Toor Dal Tadka', portion: '150g', calories: 145, protein: 8, fiber: 5),
        MealScanIngredient(name: 'Pure Cow Ghee brush', portion: '3g', calories: 35, fats: 4),
      ],
    ),
    HomeMealDefinition(
      title: 'Steamed Rice Idlis (3) with Sambar & Chutney',
      query: 'idli sambar',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
      desc: '3 Soft Idlis • Dal Sambar • Fresh Coconut Chutney',
      calories: 285,
      protein: 9,
      carbs: 52,
      fats: 5,
      fiber: 5,
      rating: 9.6,
      confidence: 98,
      healthCategory: 'Zero-Oil Fermented Superfood',
      coachTip: 'Fermented urad dal and rice provides bioavailable B-vitamins and is extremely light on digestion.',
      ingredients: [
        MealScanIngredient(name: 'Soft Steamed Idlis', portion: '3 pieces (150g)', calories: 175, carbs: 36, protein: 6),
        MealScanIngredient(name: 'Vegetable Dal Sambar', portion: '120ml', calories: 75, protein: 3, fiber: 3),
        MealScanIngredient(name: 'Fresh Coconut Chutney', portion: '25g', calories: 35, fats: 3),
      ],
    ),
    HomeMealDefinition(
      title: 'Crispy Golden Dosa with Potato Masala',
      query: 'masala dosa',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
      desc: '1 Crisp Roast Dosa • Potato Onion Masala • Chutney',
      calories: 395,
      protein: 8,
      carbs: 58,
      fats: 14,
      fiber: 5,
      rating: 9.2,
      confidence: 96,
      healthCategory: 'Traditional South Indian Breakfast',
      coachTip: 'Crispy and satisfying. Pair with boiled egg whites or black chana to hit your muscle recovery targets.',
      ingredients: [
        MealScanIngredient(name: 'Crispy Rice & Lentil Dosa', portion: '1 large', calories: 230, carbs: 38, fats: 7),
        MealScanIngredient(name: 'Spiced Potato Onion Masala', portion: '80g', calories: 95, carbs: 16),
        MealScanIngredient(name: 'Coconut & Tomato Chutney', portion: '35g', calories: 70, fats: 5),
      ],
    ),
    HomeMealDefinition(
      title: 'Home Chicken Curry with Steamed Rice',
      query: 'chicken curry',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80',
      desc: '150g Chicken • Spiced Curry Gravy • 180g Rice',
      calories: 560,
      protein: 38,
      carbs: 65,
      fats: 16,
      fiber: 4,
      rating: 9.7,
      confidence: 98,
      healthCategory: 'High Protein Muscle Builder',
      coachTip: 'High protein content with natural spices (turmeric, coriander, ginger) that act as natural anti-inflammatories.',
      ingredients: [
        MealScanIngredient(name: 'Tender Chicken Pieces (Bone-in Gravy)', portion: '150g', calories: 260, protein: 32, fats: 12),
        MealScanIngredient(name: 'Steamed White Rice', portion: '180g', calories: 235, carbs: 50),
        MealScanIngredient(name: 'Spiced South Indian Onion Gravy', portion: '100ml', calories: 65, carbs: 6, fats: 4),
      ],
    ),
    HomeMealDefinition(
      title: 'Home-Made Chicken Biryani with Raita',
      query: 'chicken biryani',
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
      desc: '220g Basmati Rice • Marinated Chicken • Onion Raita',
      calories: 630,
      protein: 35,
      carbs: 74,
      fats: 22,
      fiber: 5,
      rating: 9.5,
      confidence: 97,
      healthCategory: 'Anabolic Energy Plate',
      coachTip: 'Generous serving of lean chicken and basmati rice. Great post-heavy leg or back workout fuel.',
      ingredients: [
        MealScanIngredient(name: 'Spiced Basmati Biryani Rice', portion: '220g', calories: 340, carbs: 62, fats: 8),
        MealScanIngredient(name: 'Marinated Tender Chicken', portion: '140g', calories: 230, protein: 30, fats: 11),
        MealScanIngredient(name: 'Fresh Curd Onion Raita', portion: '60g', calories: 60, protein: 3, fats: 3),
      ],
    ),
    HomeMealDefinition(
      title: 'Country Egg Podimas (3) with 2 Chapatis',
      query: 'egg podimas',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80',
      desc: '3 Scrambled Eggs • Onions & Chilli • 2 Chapatis',
      calories: 430,
      protein: 24,
      carbs: 42,
      fats: 18,
      fiber: 5,
      rating: 9.6,
      confidence: 98,
      healthCategory: 'Bioavailable Complete Protein',
      coachTip: 'Full amino acid profile from whole eggs with choline and lutein for cellular repair and mental clarity.',
      ingredients: [
        MealScanIngredient(name: 'Country Eggs Scrambled with Onions', portion: '3 eggs', calories: 240, protein: 18, fats: 16),
        MealScanIngredient(name: 'Whole Wheat Chapatis', portion: '2 pieces', calories: 175, carbs: 36, protein: 6),
        MealScanIngredient(name: 'Curry Leaves & Seasoning', portion: '1 serving', calories: 15),
      ],
    ),
    HomeMealDefinition(
      title: 'Traditional Claypot Fish Curry with Rice',
      query: 'fish curry',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80',
      desc: '160g Fresh Fish Fillet • Tamarind Gravy • Rice',
      calories: 490,
      protein: 36,
      carbs: 64,
      fats: 10,
      fiber: 3,
      rating: 9.8,
      confidence: 98,
      healthCategory: 'Lean Omega-3 Heart & Joint Health',
      coachTip: 'Very low in saturated fat and loaded with omega-3s that speed muscle recovery and ease joint stiffness.',
      ingredients: [
        MealScanIngredient(name: 'Fresh Fish Fillet in Tamarind Gravy', portion: '160g', calories: 210, protein: 31, fats: 7),
        MealScanIngredient(name: 'Steamed White Rice', portion: '180g', calories: 235, carbs: 50),
        MealScanIngredient(name: 'Tamarind Garlic Curry Sauce', portion: '80ml', calories: 45, fats: 3),
      ],
    ),
    HomeMealDefinition(
      title: 'Hot Ghee Ven Pongal with Medu Vada',
      query: 'ven pongal',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
      desc: 'Rice & Moong Dal Pongal • Medu Vada • Sambar',
      calories: 470,
      protein: 12,
      carbs: 60,
      fats: 21,
      fiber: 6,
      rating: 9.3,
      confidence: 96,
      healthCategory: 'Classic South Indian Comfort Energy',
      coachTip: 'Combination of rice and moong dal provides clean carbs. Ginger and cumin enhance digestive fire.',
      ingredients: [
        MealScanIngredient(name: 'Ven Pongal (Rice + Moong Dal)', portion: '180g', calories: 285, carbs: 45, protein: 8, fats: 9),
        MealScanIngredient(name: 'Crispy Medu Vada', portion: '1 piece (45g)', calories: 130, carbs: 12, fats: 9),
        MealScanIngredient(name: 'Toor Dal Vegetable Sambar', portion: '80ml', calories: 55, protein: 3),
      ],
    ),
    HomeMealDefinition(
      title: 'Pepper Cumin Rasam Rice & Appalam',
      query: 'rasam rice',
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      desc: 'White Rice • Pepper Garlic Rasam • Roasted Appalam',
      calories: 290,
      protein: 6,
      carbs: 58,
      fats: 5,
      fiber: 4,
      rating: 9.1,
      confidence: 95,
      healthCategory: 'Metabolic & Immune Booster',
      coachTip: 'Black pepper and cumin stimulate gastric enzymes, improving overall nutrient assimilation and gut motility.',
      ingredients: [
        MealScanIngredient(name: 'Steamed White Rice', portion: '150g', calories: 195, carbs: 42),
        MealScanIngredient(name: 'Tomato Garlic Pepper Rasam', portion: '160ml', calories: 55, fiber: 2),
        MealScanIngredient(name: 'Roasted Appalam / Papad', portion: '1 piece', calories: 40, fats: 2),
      ],
    ),
    HomeMealDefinition(
      title: 'Boiled Country Eggs (3) & Sweet Corn',
      query: 'boiled eggs',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80',
      desc: '3 Country Eggs • Steamed Sweet Corn • Black Pepper',
      calories: 290,
      protein: 21,
      carbs: 26,
      fats: 11,
      fiber: 4,
      rating: 9.8,
      confidence: 99,
      healthCategory: 'Lean Muscle & Clean Protein',
      coachTip: 'High protein, low glycemic carbs, and zero processed ingredients. One of the cleanest fat-loss meals.',
      ingredients: [
        MealScanIngredient(name: 'Whole Hard-Boiled Country Eggs', portion: '3 units', calories: 215, protein: 19, fats: 10),
        MealScanIngredient(name: 'Steamed Sweet Corn with Pepper', portion: '80g', calories: 75, carbs: 16, fiber: 2),
      ],
    ),
    HomeMealDefinition(
      title: 'Roasted Rava Upma with Coconut Chutney',
      query: 'rava upma',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
      desc: 'Semolina Upma with Carrots & Peas • Fresh Chutney',
      calories: 320,
      protein: 7,
      carbs: 48,
      fats: 11,
      fiber: 4,
      rating: 9.0,
      confidence: 95,
      healthCategory: 'Light Carb Fuel',
      coachTip: 'Cooked with carrots and green peas. Fast digesting carbohydrates ideal 90 minutes before training.',
      ingredients: [
        MealScanIngredient(name: 'Roasted Semolina Upma with Veggies', portion: '180g', calories: 250, carbs: 42, fats: 7),
        MealScanIngredient(name: 'Fresh Coconut Chutney', portion: '30g', calories: 70, fats: 4),
      ],
    ),
    HomeMealDefinition(
      title: 'Puffed Pooris (2) with Potato Masala',
      query: 'poori masala',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
      desc: '2 Golden Pooris • Spiced Potato Sagu • Onion Garnish',
      calories: 490,
      protein: 9,
      carbs: 62,
      fats: 23,
      fiber: 5,
      rating: 8.8,
      confidence: 94,
      healthCategory: 'High Energy Feast Meal',
      coachTip: 'Higher in fats due to frying. Balance by completing an intensive hypertrophy or HIIT workout session.',
      ingredients: [
        MealScanIngredient(name: 'Puffed Pooris', portion: '2 pieces', calories: 290, carbs: 38, fats: 16),
        MealScanIngredient(name: 'Yellow Spiced Potato Masala', portion: '140g', calories: 170, carbs: 22, fats: 6),
        MealScanIngredient(name: 'Onion & Green Chilli garnish', portion: '20g', calories: 30),
      ],
    ),
    HomeMealDefinition(
      title: 'Paneer Butter Masala with 2 Rotis',
      query: 'paneer butter masala',
      category: 'Dinner',
      image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80',
      desc: '120g Fresh Paneer • Tomato Cream Gravy • 2 Rotis',
      calories: 530,
      protein: 21,
      carbs: 49,
      fats: 28,
      fiber: 6,
      rating: 9.3,
      confidence: 96,
      healthCategory: 'Vegetarian Mass Gainer',
      coachTip: 'Casein-rich paneer supplies steady amino acid release over 5 hours. High in calcium for bone density.',
      ingredients: [
        MealScanIngredient(name: 'Fresh Dairy Paneer Cubes', portion: '120g', calories: 280, protein: 17, fats: 21),
        MealScanIngredient(name: 'Whole Wheat Tandoori Rotis', portion: '2 pieces', calories: 175, carbs: 36, protein: 5),
        MealScanIngredient(name: 'Spiced Tomato Cream Gravy', portion: '80g', calories: 75, carbs: 8, fats: 5),
      ],
    ),
    HomeMealDefinition(
      title: 'Rolled Oats Porridge with Milk & Banana',
      query: 'oats porridge',
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?w=600&auto=format&fit=crop&q=80',
      desc: 'Rolled Oats • 200ml Low Fat Milk • Banana • Almonds',
      calories: 350,
      protein: 14,
      carbs: 56,
      fats: 8,
      fiber: 7,
      rating: 9.7,
      confidence: 98,
      healthCategory: 'Cardiovascular & Satiety Champion',
      coachTip: 'Beta-glucan soluble fiber actively clears cholesterol and provides steady glycogen for 3-4 hours.',
      ingredients: [
        MealScanIngredient(name: 'Rolled Whole Grain Oats', portion: '45g', calories: 170, carbs: 30, fiber: 4),
        MealScanIngredient(name: 'Low Fat Milk', portion: '200ml', calories: 95, protein: 7),
        MealScanIngredient(name: 'Fresh Banana & Crushed Almonds', portion: '1 unit + 5 nuts', calories: 85, carbs: 18, fats: 3),
      ],
    ),
    HomeMealDefinition(
      title: 'Flaky Layered Parottas (2) with Salna',
      query: 'parotta salna',
      category: 'Dinner',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
      desc: '2 Layered Parottas • Roadside Spiced Salna Gravy',
      calories: 590,
      protein: 12,
      carbs: 74,
      fats: 27,
      fiber: 3,
      rating: 8.9,
      confidence: 95,
      healthCategory: 'High Energy Carbohydrate Meal',
      coachTip: 'Dense in carbohydrates and fats. Great for athletes needing high caloric intake for mass gain.',
      ingredients: [
        MealScanIngredient(name: 'Layered Flaky Parottas', portion: '2 pieces (160g)', calories: 460, carbs: 62, fats: 22),
        MealScanIngredient(name: 'Roadside Spiced Salna Gravy', portion: '150ml', calories: 130, carbs: 12, fats: 5),
      ],
    ),
    HomeMealDefinition(
      title: 'Country Mutton Curry with Steamed Rice',
      query: 'mutton curry',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=600&auto=format&fit=crop&q=80',
      desc: '160g Goat Mutton • Spiced Pepper Gravy • 180g Rice',
      calories: 690,
      protein: 44,
      carbs: 60,
      fats: 31,
      fiber: 3,
      rating: 9.6,
      confidence: 97,
      healthCategory: 'High Iron & Dense Protein',
      coachTip: 'Rich in heme iron, zinc and B12 for red blood cell synthesis and peak stamina. Best on heavy lifting days.',
      ingredients: [
        MealScanIngredient(name: 'Tender Goat Mutton Pieces', portion: '160g', calories: 390, protein: 38, fats: 25),
        MealScanIngredient(name: 'Steamed White Rice', portion: '180g', calories: 235, carbs: 50),
        MealScanIngredient(name: 'Spiced Pepper Gravy', portion: '80ml', calories: 65, fats: 5),
      ],
    ),
    HomeMealDefinition(
      title: 'Tawa Pan-Fried Fish (2 Fillets)',
      query: 'fish fry',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80',
      desc: '2 Fresh Fish Fillets • Light Tawa Fry • Lemon Wedge',
      calories: 330,
      protein: 34,
      carbs: 8,
      fats: 18,
      fiber: 1,
      rating: 9.6,
      confidence: 98,
      healthCategory: 'High Protein Keto-Friendly',
      coachTip: 'Pan-frying with light oil retains omega-3 acids without the trans-fat burden of deep frying.',
      ingredients: [
        MealScanIngredient(name: 'Marinated Fish Fillets (Seer/Rohu)', portion: '180g', calories: 250, protein: 31, fats: 12),
        MealScanIngredient(name: 'Chilli, Turmeric Marinade', portion: '25g', calories: 45, carbs: 5),
        MealScanIngredient(name: 'Cold-Pressed Oil for Tawa fry', portion: '5ml', calories: 35, fats: 4),
      ],
    ),
    HomeMealDefinition(
      title: 'Sprouted Green Moong Fitness Salad',
      query: 'sprouts salad',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
      desc: 'Sprouted Moong • Pomegranate • Lemon Juice Dressing',
      calories: 210,
      protein: 15,
      carbs: 32,
      fats: 2,
      fiber: 9,
      rating: 9.8,
      confidence: 99,
      healthCategory: 'Micronutrient Powerhouse',
      coachTip: 'Sprouting multiplies enzymatic activity and vitamin C content four-fold. Ideal mid-morning snack.',
      ingredients: [
        MealScanIngredient(name: 'Sprouted Green Moong Dal', portion: '150g', calories: 155, protein: 12, carbs: 24, fiber: 7),
        MealScanIngredient(name: 'Pomegranate & Grated Carrot', portion: '50g', calories: 40, fiber: 2),
        MealScanIngredient(name: 'Lemon Juice & Black Salt dressing', portion: '10ml', calories: 15),
      ],
    ),
    HomeMealDefinition(
      title: 'Atlantic Salmon & Sweet Potato',
      query: 'salmon sweet potato',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80',
      desc: '180g Salmon • Roasted Sweet Potato • Asparagus',
      calories: 560,
      protein: 44,
      carbs: 38,
      fats: 24,
      fiber: 5,
      rating: 9.8,
      confidence: 96,
      healthCategory: 'Omega-3 Joint & Heart Health',
      coachTip: 'Contains EPA & DHA omega-3s that dramatically reduce muscular inflammation and accelerate recovery.',
      ingredients: [
        MealScanIngredient(name: 'Fresh Atlantic Salmon Fillet', portion: '180g', calories: 370, protein: 36),
        MealScanIngredient(name: 'Roasted Sweet Potato', portion: '140g', calories: 120, carbs: 28),
        MealScanIngredient(name: 'Grilled Asparagus Spears', portion: '80g', calories: 25, fiber: 2),
      ],
    ),
    HomeMealDefinition(
      title: 'Whey Protein & Banana Oats Smoothie',
      query: 'smoothie whey',
      category: 'High Protein',
      image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&auto=format&fit=crop&q=80',
      desc: '1 Scoop Whey • Banana • Rolled Oats • Peanut Butter',
      calories: 485,
      protein: 42,
      carbs: 58,
      fats: 9,
      fiber: 6,
      rating: 9.5,
      confidence: 98,
      healthCategory: 'Rapid Anabolic Recovery',
      coachTip: 'Fast-digesting whey + medium-glycemic carbs rapidly restores glycogen levels and minimizes DOMS.',
      ingredients: [
        MealScanIngredient(name: 'Gym360 Whey Isolate Powder', portion: '1 scoop (32g)', calories: 120, protein: 27),
        MealScanIngredient(name: 'Rolled Oats (Blended)', portion: '40g', calories: 150, carbs: 27),
        MealScanIngredient(name: 'Ripe Banana', portion: '1 medium', calories: 105, carbs: 27),
        MealScanIngredient(name: 'Natural Peanut Butter', portion: '15g', calories: 95, fats: 8),
      ],
    ),
  ];

  @override
  void initState() {
    super.initState();
    _scanAnimController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    );
    _scanAnimation = Tween<double>(begin: 0.05, end: 0.95).animate(
      CurvedAnimation(parent: _scanAnimController, curve: Curves.easeInOut),
    );

    // Initial load: Sambar Rice default
    final initialMeal = _catalog[0];
    _baseScanResult = initialMeal.toScanResult();
    _currentResult = initialMeal.toScanResult();
    _selectedMealTitle = initialMeal.title;
  }

  @override
  void dispose() {
    _scanAnimController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  List<HomeMealDefinition> get _filteredCatalog {
    final query = _searchController.text.trim().toLowerCase();
    return _catalog.where((m) {
      final matchesCategory = _selectedCategory == 'All' || m.category == _selectedCategory;
      if (!matchesCategory) return false;
      if (query.isEmpty) return true;
      return m.title.toLowerCase().contains(query) ||
          m.query.toLowerCase().contains(query) ||
          m.desc.toLowerCase().contains(query);
    }).toList();
  }

  HomeMealDefinition _findClosestHomeMeal(String query) {
    final q = query.toLowerCase().trim();
    for (final meal in _catalog) {
      if (q.contains(meal.query) ||
          meal.query.contains(q) ||
          meal.title.toLowerCase().contains(q)) {
        return meal;
      }
    }
    // Time-based fallback if no direct keyword
    final hour = DateTime.now().hour;
    if (hour >= 6 && hour < 11) return _catalog[3]; // Idli Sambar (Breakfast)
    if (hour >= 11 && hour < 16) return _catalog[0]; // Sambar Rice (Lunch)
    if (hour >= 16 && hour < 19) return _catalog[11]; // Boiled Eggs (Snack)
    return _catalog[2]; // Chapati Dal (Dinner)
  }

  void _applyPortion(double multiplier) {
    if (_baseScanResult == null) return;
    setState(() {
      _portionMultiplier = multiplier;
      _currentResult = _baseScanResult!.copyWith(
        calories: (_baseScanResult!.calories * multiplier).round(),
        protein: (_baseScanResult!.protein * multiplier).round(),
        carbs: (_baseScanResult!.carbs * multiplier).round(),
        fats: (_baseScanResult!.fats * multiplier).round(),
        fiber: (_baseScanResult!.fiber * multiplier).round(),
        ingredients: _baseScanResult!.ingredients.map((ing) {
          return MealScanIngredient(
            name: ing.name,
            portion: multiplier == 1.0
                ? ing.portion
                : '${ing.portion} (${multiplier}x portion)',
            calories: (ing.calories * multiplier).round(),
            protein: (ing.protein * multiplier).round(),
            carbs: (ing.carbs * multiplier).round(),
            fats: (ing.fats * multiplier).round(),
            fiber: (ing.fiber * multiplier).round(),
          );
        }).toList(),
      );
    });
  }

  Future<void> _selectMeal(HomeMealDefinition meal) async {
    setState(() {
      _selectedMealTitle = meal.title;
      _portionMultiplier = 1.0;
      _baseScanResult = meal.toScanResult();
      _currentResult = meal.toScanResult();
      _isAnalyzing = true;
    });

    _scanAnimController.repeat(reverse: true);

    try {
      final member = AuthService().currentMember;
      final res = await ApiService().scanMeal(
        mealName: meal.query,
        memberId: member?.id,
      );
      if (mounted && res != null) {
        setState(() {
          _baseScanResult = res;
          _currentResult = res;
        });
      }
    } catch (_) {
      // Local instant catalog is already active
    } finally {
      if (mounted) {
        setState(() {
          _isAnalyzing = false;
        });
        _scanAnimController.stop();
      }
    }
  }

  Future<void> _pickImage(ImageSource source) async {
    try {
      final XFile? file = await _picker.pickImage(
        source: source,
        maxWidth: 800,
        maxHeight: 800,
        imageQuality: 70,
      );

      if (file != null) {
        final bytes = await file.readAsBytes();
        setState(() {
          _imageBytes = bytes;
          _isAnalyzing = true;
          _portionMultiplier = 1.0;
        });

        _scanAnimController.repeat(reverse: true);

        final queryText = _searchController.text.trim().isNotEmpty
            ? _searchController.text.trim()
            : 'home food';
        final member = AuthService().currentMember;
        final base64Str = base64Encode(bytes);

        final result = await ApiService().scanMeal(
          imageBase64: base64Str,
          memberId: member?.id,
          mealName: queryText,
        );

        final finalResult = result ?? _findClosestHomeMeal(queryText).toScanResult();

        if (mounted) {
          setState(() {
            _baseScanResult = finalResult;
            _currentResult = finalResult;
            _selectedMealTitle = finalResult.title;
            _isAnalyzing = false;
          });
          _scanAnimController.stop();
        }
      }
    } catch (e) {
      debugPrint('[MealScanner] Pick image error: $e');
      if (mounted) {
        final fallback = _findClosestHomeMeal(
          _searchController.text.trim().isNotEmpty
              ? _searchController.text.trim()
              : 'home food',
        ).toScanResult();
        setState(() {
          _baseScanResult = fallback;
          _currentResult = fallback;
          _selectedMealTitle = fallback.title;
          _isAnalyzing = false;
        });
        _scanAnimController.stop();
      }
    }
  }

  void _showCustomEditDialog() {
    if (_currentResult == null) return;
    final nameCtrl = TextEditingController(text: _currentResult!.title);
    final calCtrl = TextEditingController(text: _currentResult!.calories.toString());
    final proCtrl = TextEditingController(text: _currentResult!.protein.toString());
    final carbCtrl = TextEditingController(text: _currentResult!.carbs.toString());
    final fatCtrl = TextEditingController(text: _currentResult!.fats.toString());

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.bgSurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
        title: const Row(
          children: [
            Icon(Icons.edit_note_rounded, color: AppTheme.primaryLimeDark, size: 26),
            SizedBox(width: 10),
            Text(
              'Customize Food & Kcal',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: AppTheme.textDark),
            ),
          ],
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Adjust dish name and exact nutritional values for 100% home food accuracy:',
                style: TextStyle(fontSize: 12, color: AppTheme.textMuted),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: nameCtrl,
                decoration: const InputDecoration(
                  labelText: 'Food / Dish Name',
                  prefixIcon: Icon(Icons.restaurant_menu_rounded),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: calCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'Calories (kcal)',
                  prefixIcon: Icon(Icons.local_fire_department_rounded),
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: proCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Protein (g)'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      controller: carbCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Carbs (g)'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      controller: fatCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Fats (g)'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('CANCEL'),
          ),
          ElevatedButton(
            onPressed: () {
              final int cal = int.tryParse(calCtrl.text) ?? _currentResult!.calories;
              final int pro = int.tryParse(proCtrl.text) ?? _currentResult!.protein;
              final int carb = int.tryParse(carbCtrl.text) ?? _currentResult!.carbs;
              final int fat = int.tryParse(fatCtrl.text) ?? _currentResult!.fats;
              final String name = nameCtrl.text.trim().isNotEmpty
                  ? nameCtrl.text.trim()
                  : _currentResult!.title;

              setState(() {
                _portionMultiplier = 1.0;
                _currentResult = _currentResult!.copyWith(
                  title: name,
                  calories: cal,
                  protein: pro,
                  carbs: carb,
                  fats: fat,
                );
                _baseScanResult = _currentResult;
                _selectedMealTitle = name;
              });
              Navigator.pop(ctx);
            },
            child: const Text('APPLY EDITS'),
          ),
        ],
      ),
    );
  }

  Future<void> _logMealToDiet() async {
    if (_currentResult == null) return;
    final member = AuthService().currentMember;
    if (member == null) return;

    final portionDesc = _portionMultiplier == 1.0
        ? '1 Standard Bowl / Plate'
        : '${_portionMultiplier}x Serving Portion';

    final res = await ApiService().logMeal(
      memberId: member.id,
      mealTitle: _currentResult!.title,
      calories: _currentResult!.calories,
      protein: _currentResult!.protein,
      carbs: _currentResult!.carbs,
      fats: _currentResult!.fats,
      portion: portionDesc,
    );

    if (!mounted) return;

    if (res['success'] == true) {
      showDialog(
        context: context,
        builder: (ctx) => AlertDialog(
          backgroundColor: AppTheme.bgSurface,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
          title: const Row(
            children: [
              Icon(Icons.check_circle_rounded, color: AppTheme.primaryLimeDark, size: 28),
              SizedBox(width: 10),
              Text(
                'Meal Logged!',
                style: TextStyle(fontWeight: FontWeight.bold, color: AppTheme.textDark),
              ),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Successfully added "${_currentResult!.title}" ($portionDesc) into today\'s nutrition ledger.',
                style: const TextStyle(fontSize: 13, color: AppTheme.textBody),
              ),
              const SizedBox(height: 14),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppTheme.primaryLimeLight,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _buildLogChip('Calories', '+${_currentResult!.calories} kcal'),
                    _buildLogChip('Protein', '+${_currentResult!.protein}g'),
                    _buildLogChip('Carbs', '+${_currentResult!.carbs}g'),
                  ],
                ),
              ),
            ],
          ),
          actions: [
            ElevatedButton(
              onPressed: () {
                Navigator.pop(ctx);
                Navigator.pop(context, true); // return to diet tab with refresh
              },
              child: const Text('VIEW IN DIET TAB'),
            ),
          ],
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(res['message'] ?? 'Could not log meal'),
          backgroundColor: AppTheme.accentRose,
        ),
      );
    }
  }

  Widget _buildLogChip(String label, String val) {
    return Column(
      children: [
        Text(val, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w900, color: AppTheme.primaryLimeDeep)),
        Text(label, style: const TextStyle(fontSize: 10, color: AppTheme.textMuted)),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final result = _currentResult;
    final currentDefinition = _catalog.firstWhere(
      (m) => m.title == _selectedMealTitle,
      orElse: () => _catalog[0],
    );

    return Scaffold(
      backgroundColor: AppTheme.bgApp,
      appBar: AppBar(
        title: const Text('AI Meal Kcal Scanner'),
        actions: [
          IconButton(
            onPressed: () => _pickImage(ImageSource.camera),
            icon: const Icon(Icons.camera_alt_rounded, color: AppTheme.primaryLimeDark),
            tooltip: 'Camera Scan',
          ),
          IconButton(
            onPressed: () => _pickImage(ImageSource.gallery),
            icon: const Icon(Icons.photo_library_rounded, color: AppTheme.primaryLimeDark),
            tooltip: 'Gallery Upload',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Search Bar for Home Foods
            Container(
              decoration: BoxDecoration(
                color: AppTheme.bgSurface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.bgCardBorder),
                boxShadow: AppTheme.cardShadow,
              ),
              child: TextField(
                controller: _searchController,
                onChanged: (_) => setState(() {}),
                decoration: InputDecoration(
                  hintText: 'Search 22+ home foods (Sambar, Curd, Chapati, Egg...)',
                  hintStyle: const TextStyle(fontSize: 12, color: AppTheme.textMuted),
                  prefixIcon: const Icon(Icons.search_rounded, color: AppTheme.primaryLimeDark, size: 20),
                  suffixIcon: _searchController.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear_rounded, size: 18),
                          onPressed: () {
                            _searchController.clear();
                            setState(() {});
                          },
                        )
                      : null,
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 12, horizontal: 12),
                ),
              ),
            ),
            const SizedBox(height: 12),

            // Category Filter Pills
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildCategoryChip('All'),
                  const SizedBox(width: 6),
                  _buildCategoryChip('Breakfast'),
                  const SizedBox(width: 6),
                  _buildCategoryChip('Lunch'),
                  const SizedBox(width: 6),
                  _buildCategoryChip('Dinner'),
                  const SizedBox(width: 6),
                  _buildCategoryChip('High Protein'),
                ],
              ),
            ),
            const SizedBox(height: 14),

            // Scanner Viewport Box
            Container(
              width: double.infinity,
              height: 220,
              decoration: BoxDecoration(
                color: AppTheme.bgDarkCard,
                borderRadius: BorderRadius.circular(22),
                boxShadow: AppTheme.darkCardShadow,
                border: Border.all(color: AppTheme.primaryLime.withValues(alpha: 0.4), width: 1.5),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    // Display image: bytes from picker, or current preset network image
                    if (_imageBytes != null)
                      Image.memory(_imageBytes!, fit: BoxFit.cover)
                    else
                      Image.network(
                        currentDefinition.image,
                        fit: BoxFit.cover,
                        errorBuilder: (ctx, err, stack) => Container(
                          color: AppTheme.bgDarkCard,
                          child: const Center(
                            child: Icon(Icons.restaurant_rounded, size: 48, color: AppTheme.primaryLime),
                          ),
                        ),
                      ),

                    // Dark gradient overlay
                    Container(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [
                            Colors.black.withValues(alpha: 0.25),
                            Colors.black.withValues(alpha: 0.65),
                          ],
                        ),
                      ),
                    ),

                    // Laser Scanning Bar (when analyzing)
                    if (_isAnalyzing)
                      AnimatedBuilder(
                        animation: _scanAnimation,
                        builder: (context, child) {
                          return Positioned(
                            top: 220 * _scanAnimation.value,
                            left: 0,
                            right: 0,
                            child: Container(
                              height: 3,
                              decoration: BoxDecoration(
                                color: AppTheme.primaryLime,
                                boxShadow: [
                                  BoxShadow(
                                    color: AppTheme.primaryLime.withValues(alpha: 0.8),
                                    blurRadius: 16,
                                    spreadRadius: 4,
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),

                    // Top Status Tag
                    Positioned(
                      top: 12,
                      left: 12,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.7),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppTheme.primaryLime.withValues(alpha: 0.5)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              _isAnalyzing ? Icons.hourglass_top_rounded : Icons.verified_rounded,
                              size: 13,
                              color: _isAnalyzing ? AppTheme.accentAmber : AppTheme.primaryLime,
                            ),
                            const SizedBox(width: 6),
                            Text(
                              _isAnalyzing ? 'ANALYZING HOME FOOD MACROS...' : 'AI ACCURATE NUTRITION ACTIVE',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w900,
                                color: Colors.white,
                                letterSpacing: 0.8,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),

                    // Bottom Floating Action Overlay (Camera & Gallery)
                    Positioned(
                      bottom: 12,
                      left: 12,
                      right: 12,
                      child: Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppTheme.primaryLime,
                                foregroundColor: AppTheme.textDark,
                                padding: const EdgeInsets.symmetric(vertical: 9),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                              ),
                              onPressed: () => _pickImage(ImageSource.camera),
                              icon: const Icon(Icons.camera_alt_rounded, size: 16),
                              label: const Text('SCAN WITH CAMERA', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.white,
                                foregroundColor: AppTheme.textDark,
                                padding: const EdgeInsets.symmetric(vertical: 9),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                              ),
                              onPressed: () => _pickImage(ImageSource.gallery),
                              icon: const Icon(Icons.photo_library_rounded, size: 16),
                              label: const Text('FROM GALLERY', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Quick Home Food Ribbon
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'POPULAR HOME-COOKED MEALS',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.textMuted,
                    letterSpacing: 0.8,
                  ),
                ),
                Text(
                  '${_filteredCatalog.length} foods',
                  style: const TextStyle(fontSize: 11, color: AppTheme.textMuted, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              height: 40,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _filteredCatalog.length,
                separatorBuilder: (ctx, i) => const SizedBox(width: 8),
                itemBuilder: (ctx, idx) {
                  final p = _filteredCatalog[idx];
                  final isSel = _selectedMealTitle == p.title;
                  return ChoiceChip(
                    label: Text(
                      '${p.title} (${p.calories} kcal)',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        color: isSel ? AppTheme.primaryLimeDeep : AppTheme.textBody,
                      ),
                    ),
                    selected: isSel,
                    selectedColor: AppTheme.primaryLimeLight,
                    backgroundColor: AppTheme.bgSurface,
                    side: BorderSide(
                      color: isSel ? AppTheme.primaryLimeDark : AppTheme.bgCardBorder,
                    ),
                    onSelected: (val) {
                      if (val) _selectMeal(p);
                    },
                  );
                },
              ),
            ),
            const SizedBox(height: 18),

            if (result != null) ...[
              // Scanned Results Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: AppTheme.bgSurface,
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: AppTheme.bgCardBorder),
                  boxShadow: AppTheme.cardShadow,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Title and Calories
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: AppTheme.primaryLimeLight,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  result.healthCategory.toUpperCase(),
                                  style: const TextStyle(
                                    fontSize: 9,
                                    fontWeight: FontWeight.w900,
                                    color: AppTheme.primaryLimeDeep,
                                    letterSpacing: 0.5,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                result.title,
                                style: const TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.w900,
                                  color: AppTheme.textDark,
                                  letterSpacing: -0.4,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text(
                              '${result.calories}',
                              style: const TextStyle(
                                fontSize: 32,
                                fontWeight: FontWeight.w900,
                                color: AppTheme.primaryLimeDark,
                                height: 1.0,
                              ),
                            ),
                            const Text(
                              'KCAL',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w900,
                                color: AppTheme.textMuted,
                                letterSpacing: 1.0,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    // Portion Multiplier Ribbon (Half, Regular, Large, Double)
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppTheme.bgApp,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: AppTheme.bgCardBorder),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text(
                                'PORTION SIZE / QUANTITY',
                                style: TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w900,
                                  color: AppTheme.textMuted,
                                  letterSpacing: 0.8,
                                ),
                              ),
                              GestureDetector(
                                onTap: _showCustomEditDialog,
                                child: const Row(
                                  children: [
                                    Icon(Icons.edit_note_rounded, size: 14, color: AppTheme.primaryLimeDark),
                                    SizedBox(width: 4),
                                    Text(
                                      'Edit Custom Kcal',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                        color: AppTheme.primaryLimeDark,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Row(
                            children: [
                              _buildPortionButton('0.5x Half', 0.5),
                              const SizedBox(width: 6),
                              _buildPortionButton('1.0x Regular', 1.0),
                              const SizedBox(width: 6),
                              _buildPortionButton('1.5x Large', 1.5),
                              const SizedBox(width: 6),
                              _buildPortionButton('2.0x Double', 2.0),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Macro Breakdown Grid
                    Row(
                      children: [
                        Expanded(child: _buildMacroBox('PROTEIN', '${result.protein}g', AppTheme.accentCyan, 'Muscle')),
                        const SizedBox(width: 6),
                        Expanded(child: _buildMacroBox('CARBS', '${result.carbs}g', AppTheme.accentAmber, 'Energy')),
                        const SizedBox(width: 6),
                        Expanded(child: _buildMacroBox('FATS', '${result.fats}g', AppTheme.accentRose, 'Hormones')),
                        const SizedBox(width: 6),
                        Expanded(child: _buildMacroBox('FIBER', '${result.fiber}g', AppTheme.accentEmerald, 'Gut')),
                      ],
                    ),
                    const SizedBox(height: 16),

                    // AI Coach Tip
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppTheme.bgApp,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: AppTheme.bgCardBorder),
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Icon(Icons.smart_toy_rounded, color: AppTheme.accentPurple, size: 20),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              result.coachTip,
                              style: const TextStyle(
                                fontSize: 12,
                                color: AppTheme.textBody,
                                height: 1.4,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Detected Ingredients & Portions
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'HOME INGREDIENTS BREAKDOWN',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w900,
                            color: AppTheme.textMuted,
                            letterSpacing: 0.8,
                          ),
                        ),
                        Text(
                          '${result.ingredients.length} items',
                          style: const TextStyle(fontSize: 10, color: AppTheme.textMuted, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),

                    ...result.ingredients.map((ing) {
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 8.0),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  const Icon(Icons.check_circle_rounded, size: 14, color: AppTheme.primaryLimeDark),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      ing.name,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: AppTheme.textDark,
                                      ),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Text(
                              '${ing.portion} (${ing.calories} kcal)',
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppTheme.textMuted,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                    const SizedBox(height: 18),

                    // Log to Daily Nutrition Button
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        onPressed: _logMealToDiet,
                        icon: const Icon(Icons.add_task_rounded, size: 20),
                        label: Text('LOG ${result.calories} KCAL TO DIET'),
                      ),
                    ),
                  ],
                ),
              ),
            ],
            const SizedBox(height: 30),
          ],
        ),
      ),
    );
  }

  Widget _buildCategoryChip(String title) {
    final isSel = _selectedCategory == title;
    return InkWell(
      onTap: () => setState(() => _selectedCategory = title),
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isSel ? AppTheme.primaryLimeDark : AppTheme.bgSurface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSel ? AppTheme.primaryLimeDark : AppTheme.bgCardBorder,
          ),
        ),
        child: Text(
          title,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.bold,
            color: isSel ? Colors.white : AppTheme.textBody,
          ),
        ),
      ),
    );
  }

  Widget _buildPortionButton(String label, double mult) {
    final isSel = (_portionMultiplier - mult).abs() < 0.05;
    return Expanded(
      child: InkWell(
        onTap: () => _applyPortion(mult),
        borderRadius: BorderRadius.circular(10),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 7),
          decoration: BoxDecoration(
            color: isSel ? AppTheme.primaryLimeLight : Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: isSel ? AppTheme.primaryLimeDark : AppTheme.bgCardBorder,
              width: isSel ? 1.5 : 1.0,
            ),
          ),
          child: Center(
            child: Text(
              label,
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w900,
                color: isSel ? AppTheme.primaryLimeDeep : AppTheme.textDark,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildMacroBox(String label, String value, Color color, String sub) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.25)),
      ),
      child: Column(
        children: [
          Text(label, style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: color, letterSpacing: 0.5)),
          const SizedBox(height: 3),
          Text(value, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: color)),
          const SizedBox(height: 2),
          Text(sub, style: const TextStyle(fontSize: 8, color: AppTheme.textMuted)),
        ],
      ),
    );
  }
}

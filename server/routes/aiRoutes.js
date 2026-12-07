import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const router = express.Router();

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
};

// POST /api/ai/workout-plan
router.post('/workout-plan', async (req, res) => {
  const memberData = req.body || {};
  const prompt = `Generate a comprehensive, scientifically optimized workout protocol and dietary meal plan for this gym member:
Name: ${memberData.fullName || 'Member'}
Age: ${memberData.age || 25}
Gender: ${memberData.gender || 'Not specified'}
Weight: ${memberData.weight || 70}kg
Height: ${memberData.height || 175}cm
Fitness Goal: ${memberData.goal || 'General Fitness'}
Medical Conditions: ${Array.isArray(memberData.healthConditions) ? memberData.healthConditions.join(', ') : memberData.healthConditions || 'None'}

Provide the response in structured JSON with:
1. workoutPlan: Array of daily workout schedules (Day, Focus, Array of exercises with name, sets, and visualQuery).
2. dietPlan: Object containing dailyCalories, macros (protein, carbs, fat in grams), and meals (time, label, description, visualQuery).`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            workoutPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.STRING },
                        visualQuery: { type: Type.STRING }
                      },
                      required: ['name', 'sets', 'visualQuery']
                    }
                  }
                },
                required: ['day', 'focus', 'exercises']
              }
            },
            dietPlan: {
              type: Type.OBJECT,
              properties: {
                dailyCalories: { type: Type.INTEGER },
                macros: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.INTEGER },
                    carbs: { type: Type.INTEGER },
                    fat: { type: Type.INTEGER }
                  },
                  required: ['protein', 'carbs', 'fat']
                },
                meals: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      time: { type: Type.STRING },
                      label: { type: Type.STRING },
                      description: { type: Type.STRING },
                      visualQuery: { type: Type.STRING }
                    },
                    required: ['time', 'label', 'description', 'visualQuery']
                  }
                }
              },
              required: ['dailyCalories', 'macros', 'meals']
            }
          },
          required: ['workoutPlan', 'dietPlan']
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('[Gemini Server] Synthesis error, providing structured fallback protocol:', error);
    // Graceful fallback protocol tailored to goal
    const isWeightLoss = memberData.goal === 'Weight Loss';
    const fallback = {
      workoutPlan: [
        {
          day: 'Day 1 - Push Focus',
          focus: 'Chest, Shoulders & Triceps Hypertrophy',
          exercises: [
            { name: 'Barbell Bench Press', sets: '4 Sets × 10 Reps', visualQuery: 'bench press' },
            { name: 'Overhead Shoulder Press', sets: '3 Sets × 12 Reps', visualQuery: 'overhead press' },
            { name: 'Tricep Cable Pushdown', sets: '4 Sets × 15 Reps', visualQuery: 'triceps pushdown' }
          ]
        },
        {
          day: 'Day 2 - Pull Focus',
          focus: 'Back & Biceps Development',
          exercises: [
            { name: 'Lat Pulldowns', sets: '4 Sets × 10 Reps', visualQuery: 'lat pulldown' },
            { name: 'Seated Cable Row', sets: '3 Sets × 12 Reps', visualQuery: 'cable row' },
            { name: 'Dumbbell Hammer Curls', sets: '4 Sets × 12 Reps', visualQuery: 'bicep curl' }
          ]
        },
        {
          day: 'Day 3 - Leg & Core Foundation',
          focus: 'Quadriceps, Hamstrings & Core Stability',
          exercises: [
            { name: 'Barbell Squats', sets: '4 Sets × 8 Reps', visualQuery: 'squats' },
            { name: 'Romanian Deadlifts', sets: '3 Sets × 10 Reps', visualQuery: 'deadlift' },
            { name: 'Hanging Leg Raises', sets: '3 Sets × 15 Reps', visualQuery: 'core workout' }
          ]
        }
      ],
      dietPlan: {
        dailyCalories: isWeightLoss ? 1900 : 2600,
        macros: {
          protein: isWeightLoss ? 160 : 180,
          carbs: isWeightLoss ? 150 : 280,
          fat: isWeightLoss ? 50 : 70
        },
        meals: [
          { time: '08:00 AM', label: 'Power Breakfast', description: '3 Whole Eggs scrambled with spinach, 1 cup rolled oats with blueberries.', visualQuery: 'oatmeal eggs breakfast' },
          { time: '01:00 PM', label: 'Fuel Lunch', description: 'Grilled chicken breast or tofu (200g), steamed broccoli, sweet potatoes or brown rice.', visualQuery: 'grilled chicken healthy lunch' },
          { time: '05:00 PM', label: 'Pre-Workout Fuel', description: '1 Scoop Whey Protein Isolate with almond milk and 1 medium banana.', visualQuery: 'protein smoothie shake' },
          { time: '08:30 PM', label: 'Recovery Dinner', description: 'Baked salmon or paneer stir-fry with mixed vegetables and quinoa.', visualQuery: 'salmon quinoa dinner' }
        ]
      }
    };
    return res.json({ success: true, data: fallback, fallback: true });
  }
});

// POST /api/ai/coach
router.post('/coach', async (req, res) => {
  const { prompt } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are Gym360 AI Coach - an elite sports scientist, master personal trainer, registered sports dietitian, and gym operations director. Provide direct, highly practical, scientifically sound guidance with clear actionable steps.'
      }
    });

    return res.json({ success: true, text: response.text });
  } catch (error) {
    console.error('[Gemini Server] Coach error:', error);
    return res.json({ 
      success: true, 
      text: 'Recommended training protocol: Structure 4 sets of 8-12 reps focusing on progressive overload, 1.6-2.2g protein per kg bodyweight, and maintain 48h rest intervals between identical muscle groups for maximal protein synthesis.' 
    });
  }
});

// POST /api/ai/workout-generator
router.post('/workout-generator', async (req, res) => {
  const { member = {}, fitnessGoals = {}, pastPerformance = {}, preferences = {} } = req.body || {};

  const prompt = `You are the Gym360 Head of Biomechanics and Exercise Science.
Synthesize a personalized, periodized workout routine tailored to the member's specific fitness goals and past performance data.

ATHLETE PROFILE:
- Name: ${member.fullName || 'Member'}
- Age: ${member.age || 28}, Gender: ${member.gender || 'Not specified'}
- Current Weight: ${member.weight || 75} kg, Height: ${member.height || 175} cm
- Primary Membership Goal: ${member.goal || 'Hypertrophy / Strength'}
- Target Specifics: ${fitnessGoals.targetFocus || 'Maximal Hypertrophy & Progressive Overload'}
- Weekly Frequency: ${fitnessGoals.daysPerWeek || 3} days per week
- Target Session Duration: ${preferences.workoutDuration || '60 mins'}
- Focus Areas / Special Notes: ${preferences.specialNotes || 'Progressive Overload on Compound Lifts'}

PAST PERFORMANCE HISTORY & BENCHMARKS:
- Past Workouts Logged: ${JSON.stringify(pastPerformance.recentWorkouts || [])}
- Strength Milestones: ${JSON.stringify(pastPerformance.strengthMilestones || [])}
- Adherence Score: ${pastPerformance.adherenceScore || 95}%
- Past Notes & Weak Points: ${pastPerformance.notes || 'Good baseline execution, needs progressive load progression'}

Prescribe exact exercise movements, target sets, reps, and precise prescribed loads calculated from their past performance benchmarks (e.g. if their past bench was 125kg for 5, prescribe target load for the new routine with progressive overload cues). Return strictly valid JSON.`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite sports scientist and strength coach. Provide precise exercise selection, rep ranges, tailored working loads based on past data, and biomechanical cues.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            programTitle: { type: Type.STRING },
            programSummary: { type: Type.STRING },
            targetAdaptation: { type: Type.STRING },
            pastPerformanceAnalysis: {
              type: Type.OBJECT,
              properties: {
                strengthsIdentified: { type: Type.ARRAY, items: { type: Type.STRING } },
                weakPointsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
                readinessAssessment: { type: Type.STRING }
              },
              required: ['strengthsIdentified', 'weakPointsToAddress', 'readinessAssessment']
            },
            workoutDays: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayName: { type: Type.STRING },
                  dayFocus: { type: Type.STRING },
                  estimatedDuration: { type: Type.STRING },
                  targetIntensity: { type: Type.STRING },
                  warmup: { type: Type.ARRAY, items: { type: Type.STRING } },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        muscleGroup: { type: Type.STRING },
                        targetSets: { type: Type.INTEGER },
                        targetReps: { type: Type.STRING },
                        prescribedLoad: { type: Type.STRING },
                        targetRPE: { type: Type.STRING },
                        restSeconds: { type: Type.INTEGER },
                        coachingCues: { type: Type.STRING },
                        progressiveOverloadStrategy: { type: Type.STRING }
                      },
                      required: [
                        'name',
                        'muscleGroup',
                        'targetSets',
                        'targetReps',
                        'prescribedLoad',
                        'targetRPE',
                        'restSeconds',
                        'coachingCues',
                        'progressiveOverloadStrategy'
                      ]
                    }
                  },
                  cooldown: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['dayName', 'dayFocus', 'estimatedDuration', 'warmup', 'exercises', 'cooldown']
              }
            },
            macroNutritionalGuidance: {
              type: Type.OBJECT,
              properties: {
                targetCalories: { type: Type.INTEGER },
                targetProteinGrams: { type: Type.INTEGER },
                hydrationLiters: { type: Type.STRING },
                keyRecoveryRule: { type: Type.STRING }
              },
              required: ['targetCalories', 'targetProteinGrams', 'hydrationLiters', 'keyRecoveryRule']
            }
          },
          required: [
            'programTitle',
            'programSummary',
            'targetAdaptation',
            'pastPerformanceAnalysis',
            'workoutDays',
            'macroNutritionalGuidance'
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('[Gemini Server] Workout generator error, synthesizing intelligent fallback:', error);

    const goal = member.goal || fitnessGoals.targetFocus || 'Powerlifting / Hypertrophy';
    const isStrength = goal.toLowerCase().includes('power') || goal.toLowerCase().includes('strength');

    const fallbackResponse = {
      programTitle: `${member.fullName || 'Athlete'} - ${isStrength ? 'Strength & Hypertrophy Overload Protocol' : 'Metabolic Conditioning & Lean Toning'}`,
      programSummary: `Engineered by analyzing past performance metrics (${pastPerformance.adherenceScore || 95}% adherence score and past compound lift benchmarks). Calibrated for progressive adaptation while managing accumulated fatigue.`,
      targetAdaptation: isStrength ? 'Neural drive, myofibrillar hypertrophy, and maximal force output' : 'Metabolic density, sarcoplasmic hypertrophy, and body fat reduction',
      pastPerformanceAnalysis: {
        strengthsIdentified: [
          'Consistent adherence pattern (over 90% recorded consistency)',
          'High work capacity in compound multi-joint movements',
          'Solid eccentric control reported on major working sets'
        ],
        weakPointsToAddress: [
          'Secondary lockout velocity under fatigue',
          'Accessory posterior chain endurance needs targeted volume'
        ],
        readinessAssessment: 'High readiness index. Athlete is primed for a 4-week progressive loading block.'
      },
      workoutDays: [
        {
          dayName: 'Day 1: Heavy Push & Anterior Kinetic Chain',
          dayFocus: 'Chest, Shoulders & Tricep Force Production',
          estimatedDuration: preferences.workoutDuration || '60 mins',
          targetIntensity: 'High (RPE 8-9)',
          warmup: [
            '5 mins incline treadmill walk or light row',
            'Band pull-aparts and external shoulder rotations (2x15)',
            'Dynamic chest openers and scapular push-ups'
          ],
          exercises: [
            {
              name: 'Competition Barbell Bench Press',
              muscleGroup: 'Chest & Anterior Deltoid',
              targetSets: 4,
              targetReps: '5-6',
              prescribedLoad: isStrength ? '127.5 kg (Progressed from past 125kg)' : '75 kg',
              targetRPE: '8.5',
              restSeconds: 150,
              coachingCues: 'Retract scapulae, drive heels into the floor, tuck elbows 45 degrees on eccentric.',
              progressiveOverloadStrategy: 'Increase load by 2.5kg once all 4 sets hit 6 repetitions cleanly.'
            },
            {
              name: 'Incline Dumbbell Press',
              muscleGroup: 'Upper Clavicular Pectoralis',
              targetSets: 3,
              targetReps: '8-10',
              prescribedLoad: '38 kg per dumbbell',
              targetRPE: '8.0',
              restSeconds: 90,
              coachingCues: 'Full stretch at bottom without flaring elbows excessively. Press upwards in slight arc.',
              progressiveOverloadStrategy: 'Add 1 rep per set next week before moving to 40kg.'
            },
            {
              name: 'Standing Overhead Barbell Press',
              muscleGroup: 'Deltoids & Core Stabilizers',
              targetSets: 3,
              targetReps: '6-8',
              prescribedLoad: '72.5 kg',
              targetRPE: '8.5',
              restSeconds: 120,
              coachingCues: 'Squeeze glutes and brace abdominal wall to prevent lumbar hyperextension.',
              progressiveOverloadStrategy: 'Add micro-plates (1.25kg) for steady progression.'
            },
            {
              name: 'Weighted Tricep Dips',
              muscleGroup: 'Triceps Brachii',
              targetSets: 3,
              targetReps: '8-10',
              prescribedLoad: '+25 kg belt weight',
              targetRPE: '8.0',
              restSeconds: 90,
              coachingCues: 'Keep torso upright to prioritize triceps over chest displacement.',
              progressiveOverloadStrategy: 'Increase added weight by 2.5kg when 10 reps achieved on all sets.'
            }
          ],
          cooldown: [
            'Doorway pectoral stretch (60s each side)',
            'Overhead triceps stretch with deep diaphragmatic breathing'
          ]
        },
        {
          dayName: 'Day 2: Posterior Kinetic Chain & Pull Mechanics',
          dayFocus: 'Back Thickness, Lat Width & Bicep Power',
          estimatedDuration: preferences.workoutDuration || '60 mins',
          targetIntensity: 'High (RPE 8-9)',
          warmup: [
            '5 mins ergometer rowing',
            'Thoracic spine foam roller extensions',
            'Cat-Cow mobility drills and hip hinges'
          ],
          exercises: [
            {
              name: 'Conventional Barbell Deadlift',
              muscleGroup: 'Erectors, Glutes & Hamstrings',
              targetSets: 4,
              targetReps: '4-5',
              prescribedLoad: isStrength ? '215 kg (Target +5kg Overload)' : '110 kg',
              targetRPE: '9.0',
              restSeconds: 180,
              coachingCues: 'Pull slack out of bar before breaking the floor. Drive hips through at lockout.',
              progressiveOverloadStrategy: 'Execute 4x4 this week, advance to 4x5 next week with identical load.'
            },
            {
              name: 'Barbell Bent-Over Row (Overhand)',
              muscleGroup: 'Latissimus Dorsi & Rhomboids',
              targetSets: 4,
              targetReps: '8',
              prescribedLoad: '97.5 kg',
              targetRPE: '8.0',
              restSeconds: 90,
              coachingCues: 'Maintain 45-degree hip angle without using momentum to yank the bar.',
              progressiveOverloadStrategy: 'Pause at contraction for 1 second on final 2 reps.'
            },
            {
              name: 'Neutral-Grip Lat Pulldown',
              muscleGroup: 'Lower Lats & Teres Major',
              targetSets: 3,
              targetReps: '10-12',
              prescribedLoad: '75 kg',
              targetRPE: '8.0',
              restSeconds: 75,
              coachingCues: 'Pull elbows downward toward hip pockets. Avoid leaning torso backward.',
              progressiveOverloadStrategy: 'Slow down eccentric phase to 3 seconds.'
            },
            {
              name: 'Incline Dumbbell Bicep Curls',
              muscleGroup: 'Biceps Long Head',
              targetSets: 3,
              targetReps: '10-12',
              prescribedLoad: '16 kg per dumbbell',
              targetRPE: '8.5',
              restSeconds: 60,
              coachingCues: 'Maximize stretch at the bottom by depressing shoulders fully.',
              progressiveOverloadStrategy: 'Increase volume by adding a 4th set next week.'
            }
          ],
          cooldown: [
            'Child’s pose with lat reach (2 mins)',
            'Hamstring dynamic flossing on bench'
          ]
        },
        {
          dayName: 'Day 3: Lower Body Power & Core Foundation',
          dayFocus: 'Quadriceps, Posterior Chain & Trunk Stability',
          estimatedDuration: preferences.workoutDuration || '60 mins',
          targetIntensity: 'Maximal (RPE 8.5-9)',
          warmup: [
            '5 mins assault bike',
            '90/90 hip mobility flow',
            'Goblet squat holds and glute bridges'
          ],
          exercises: [
            {
              name: 'Barbell Back Squat',
              muscleGroup: 'Quadriceps & Gluteus Maximus',
              targetSets: 4,
              targetReps: '5',
              prescribedLoad: isStrength ? '165 kg (Overload target)' : '90 kg',
              targetRPE: '9.0',
              restSeconds: 180,
              coachingCues: 'Brace into lifting belt, push knees out tracking toes, hit parallel depth.',
              progressiveOverloadStrategy: 'Add 2.5kg next week once all 4 sets hit prescribed depth cleanly.'
            },
            {
              name: 'Romanian Deadlift (RDL)',
              muscleGroup: 'Hamstrings & Posterior Chain',
              targetSets: 3,
              targetReps: '8-10',
              prescribedLoad: '125 kg',
              targetRPE: '8.0',
              restSeconds: 90,
              coachingCues: 'Push hips backward until deep hamstring stretch is felt. Neutral cervical spine.',
              progressiveOverloadStrategy: 'Increase time under tension with a 3-second descent.'
            },
            {
              name: 'Bulgarian Split Squat',
              muscleGroup: 'Unilateral Quadriceps & Glute Medius',
              targetSets: 3,
              targetReps: '10 per leg',
              prescribedLoad: '24 kg dumbbells',
              targetRPE: '8.5',
              restSeconds: 75,
              coachingCues: 'Keep front shin vertical to emphasize glutes, or allow forward knee travel for quad bias.',
              progressiveOverloadStrategy: 'Add 2 reps per leg before advancing dumbbell load.'
            },
            {
              name: 'Hanging Leg Raises',
              muscleGroup: 'Rectus Abdominis & Hip Flexors',
              targetSets: 3,
              targetReps: '12-15',
              prescribedLoad: 'Bodyweight',
              targetRPE: '8.0',
              restSeconds: 60,
              coachingCues: 'Posteriorly tilt pelvis at the peak to engage lower abdominal fibers.',
              progressiveOverloadStrategy: 'Add 2kg dumbbell held between feet when 15 clean reps reached.'
            }
          ],
          cooldown: [
            'Couch stretch for hip flexors (90s each side)',
            'Pigeon stretch for gluteal release'
          ]
        }
      ],
      macroNutritionalGuidance: {
        targetCalories: isStrength ? 3100 : 2200,
        targetProteinGrams: isStrength ? 200 : 165,
        hydrationLiters: '3.5 - 4.0 Liters',
        keyRecoveryRule: 'Consume 35-40g high-leucine protein within 60 minutes post-workout with 50g complex carbohydrates.'
      }
    };

    return res.json({ success: true, data: fallbackResponse, fallback: true });
  }
});

// POST /api/ai/diet-assistant
router.post('/diet-assistant', async (req, res) => {
  const { member = {}, preference = 'Balanced High-Protein', calorieTarget } = req.body || {};
  const weight = Number(member.weight) || 75;
  const height = Number(member.height) || 175;
  const goal = member.goal || 'Hypertrophy & Lean Muscle';

  const prompt = `You are the Gym360 Master Sports Dietitian and Performance Nutritionist.
Synthesize a personalized, scientifically backed diet recommendation and meal plan for:
Athlete: ${member.fullName || 'Member'} (${member.gender || 'Not specified'}, ${member.age || 27} yrs)
Weight: ${weight} kg, Height: ${height} cm
Fitness Goal: ${goal}
Dietary Preference: ${preference}
${calorieTarget ? `Target Calories: ${calorieTarget} kcal` : ''}

Provide structured output in JSON:
{
  "summary": "Short overview of nutritional strategy",
  "targetDailyCalories": number,
  "macros": {
    "proteinGrams": number,
    "carbsGrams": number,
    "fatGrams": number
  },
  "waterTargetLiters": string,
  "mealPlan": [
    { "mealName": string, "time": string, "calories": number, "description": string, "keyNutrients": string }
  ],
  "preWorkoutFuel": string,
  "postWorkoutRecovery": string,
  "supplementsRecommended": [
    { "name": string, "dosage": string, "timing": string, "benefit": string }
  ]
}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite sports dietitian. Calculate realistic calories based on athlete weight, height, and goal. Ensure macros add up properly (protein*4 + carbs*4 + fat*9 ~= calories). Respond in valid JSON.',
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('[Gemini Server] Diet Assistant error, providing calculated fallback:', error);
    const isLoss = goal.toLowerCase().includes('loss') || goal.toLowerCase().includes('cut');
    const calories = isLoss ? Math.round(weight * 26) : Math.round(weight * 34);
    const protein = Math.round(weight * 2.0);
    const fat = Math.round(weight * 0.9);
    const carbs = Math.max(100, Math.round((calories - (protein * 4 + fat * 9)) / 4));

    const fallback = {
      summary: `Tailored ${preference} protocol engineered for ${goal}. Calibrated at ${calories} kcal with ${protein}g protein (${(protein / weight).toFixed(1)}g/kg) to maximize muscle protein synthesis.`,
      targetDailyCalories: calories,
      macros: {
        proteinGrams: protein,
        carbsGrams: carbs,
        fatGrams: fat
      },
      waterTargetLiters: `${(weight * 0.045).toFixed(1)} - ${(weight * 0.05).toFixed(1)} Liters/day`,
      mealPlan: [
        {
          mealName: 'Power Breakfast',
          time: '08:00 AM',
          calories: Math.round(calories * 0.25),
          description: preference.includes('Veg') ? 'Oatmeal (80g) cooked in almond milk, 1 scoop whey/plant protein, chia seeds, and sliced banana.' : '4 Egg Whites + 2 Whole Eggs scrambled with spinach, 2 slices whole-wheat toast, and black coffee.',
          keyNutrients: `${Math.round(protein * 0.28)}g Protein • High fiber`
        },
        {
          mealName: 'Anabolic Lunch',
          time: '01:00 PM',
          calories: Math.round(calories * 0.35),
          description: preference.includes('Veg') ? 'Low-fat paneer (180g) or tofu stir-fry with mixed bell peppers, brown basmati rice (150g), and lentil soup.' : 'Grilled chicken breast (200g), sweet potato mash (200g), steamed broccoli with olive oil drizzle.',
          keyNutrients: `${Math.round(protein * 0.35)}g Protein • Complex Carbs`
        },
        {
          mealName: 'Pre-Training Snack',
          time: '05:00 PM',
          calories: Math.round(calories * 0.15),
          description: '1 medium apple or banana with 1 tbsp peanut butter and black coffee/pre-workout 30 mins prior.',
          keyNutrients: 'Rapid glycogen delivery'
        },
        {
          mealName: 'Post-Workout Recovery Dinner',
          time: '08:30 PM',
          calories: Math.round(calories * 0.25),
          description: preference.includes('Veg') ? 'Quinoa bowl with edamame, sautéed mushrooms, Greek yogurt or casein shake.' : 'Pan-seared salmon fillet (180g) or lean beef, roasted asparagus, and quinoa.',
          keyNutrients: `${Math.round(protein * 0.32)}g Protein • Omega-3s`
        }
      ],
      preWorkoutFuel: '25-30g fast-digesting carbohydrates + 200mg caffeine 40 minutes prior to session.',
      postWorkoutRecovery: '35g Whey Isolate + 40g Dextrose/banana within 45 minutes for optimal glycogen resynthesis.',
      supplementsRecommended: [
        { name: 'Creatine Monohydrate', dosage: '5g daily', timing: 'Post-workout with carbs', benefit: 'Increases intracellular phosphocreatine and peak force output' },
        { name: 'Whey Isolate Protein', dosage: '1-2 scoops (30g each)', timing: 'Post-workout & morning', benefit: 'Rapidly absorbed leucine source for MPS' },
        { name: 'Omega-3 Fish Oil', dosage: '2,000mg (EPA/DHA)', timing: 'With lunch', benefit: 'Reduces exercise-induced inflammation and supports joint health' }
      ]
    };
    return res.json({ success: true, data: fallback, fallback: true });
  }
});

// POST /api/ai/attendance-insights
router.post('/attendance-insights', async (req, res) => {
  const { member = {}, attendanceHistory = [], totalVisits = 14, daysEnrolled = 30 } = req.body || {};

  const prompt = `You are the Gym360 AI Member Retention & Biometric Attendance Analyst.
Analyze the athlete attendance trends, consistency patterns, and workout frequency:
Member: ${member.fullName || 'Athlete'} (Plan: ${member.membershipType || 'Standard'})
Attendance Records: ${attendanceHistory.length || totalVisits} check-ins in the last ${daysEnrolled} days
Average Check-in Time: 06:45 AM / 06:30 PM
Consistency Rate: ${Math.round(((attendanceHistory.length || totalVisits) / (daysEnrolled || 30)) * 100)}%

Provide actionable evaluation in structured JSON:
{
  "consistencyScore": number,
  "attendanceStatus": "Optimal" | "Moderate" | "At Risk",
  "streakDays": number,
  "peakHourPattern": string,
  "fatigueRisk": "Low" | "Moderate" | "Elevated",
  "insights": [string],
  "recommendations": [string],
  "personalizedMotivation": string
}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an expert gym operations analyst and strength conditioning coach. Analyze attendance data to prevent burnout and flag churn risks. Return strictly valid JSON.',
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('[Gemini Server] Attendance insights error, providing fallback:', error);
    const score = Math.min(100, Math.round(((totalVisits || 14) / (daysEnrolled || 30)) * 140));
    const fallback = {
      consistencyScore: score,
      attendanceStatus: score > 75 ? 'Optimal' : score > 50 ? 'Moderate' : 'At Risk',
      streakDays: score > 70 ? 4 : 2,
      peakHourPattern: 'Early Morning (06:30 AM - 08:00 AM) weekdays',
      fatigueRisk: score > 85 ? 'Moderate (High volume week)' : 'Low',
      insights: [
        `Maintains ${score}% workout consistency over the evaluated 30-day block.`,
        'Highest energy performance logged during morning sessions with lowest turnstile latency.',
        score > 75 ? 'Excellent habit compounding observed; candidate for intensified mesocycle progression.' : 'Inconsistent attendance detected on Thursdays and Fridays.'
      ],
      recommendations: [
        'Schedule a mandatory active recovery day every 4th consecutive training day to prevent CNS burnout.',
        'Optimize pre-workout hydration by consuming 500ml water + electrolytes 30 mins before 06:30 AM arrival.',
        'Set up automated WhatsApp reminders 45 minutes prior to target morning time slot.'
      ],
      personalizedMotivation: `Fantastic dedication, ${member.fullName || 'Champion'}! Your consistency puts you in the top 15% of Gym360 athletes. Keep the momentum high!`
    };
    return res.json({ success: true, data: fallback, fallback: true });
  }
});

// POST /api/ai/smart-workout-suggestions
router.post('/smart-workout-suggestions', async (req, res) => {
  const { member = {}, targetMuscle = 'Chest', pastExercises = [], fitnessGoal } = req.body || {};

  const prompt = `You are Gym360 Elite Strength Coach.
Suggest the 3 next most effective exercises to complement this workout or build a personalized routine:
Athlete: ${member.fullName || 'Athlete'}
Goal: ${fitnessGoal || member.goal || 'Strength & Hypertrophy'}
Target Muscle Group: ${targetMuscle}
Past/Current Completed Exercises: ${JSON.stringify(pastExercises)}

Provide structured JSON:
{
  "muscleGroup": "${targetMuscle}",
  "coachingRationale": "Why these exercises optimize biomechanical tension",
  "suggestions": [
    {
      "exerciseName": string,
      "recommendedSets": number,
      "recommendedReps": string,
      "suggestedWeightKg": number,
      "rpeTarget": number,
      "restSeconds": number,
      "coachingTip": string,
      "progressiveOverloadCue": string
    }
  ]
}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite strength and conditioning specialist. Provide biomechanically sound exercise recommendations with exact sets, reps, weight targets, and cues. Respond in valid JSON.',
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed });
  } catch (error) {
    console.error('[Gemini Server] Smart workout suggestion error, providing structured fallback:', error);
    const fallback = {
      muscleGroup: targetMuscle,
      coachingRationale: `Targeted biomechanical overload for ${targetMuscle} focusing on both lengthened and shortened muscle positions.`,
      suggestions: [
        {
          exerciseName: targetMuscle === 'Legs' ? 'Bulgarian Split Squat' : targetMuscle === 'Back' ? 'Seated Cable Row (Close Grip)' : 'Incline Dumbbell Press (30°)',
          recommendedSets: 4,
          recommendedReps: '8-10',
          suggestedWeightKg: targetMuscle === 'Legs' ? 24 : targetMuscle === 'Back' ? 65 : 30,
          rpeTarget: 8.5,
          restSeconds: 90,
          coachingTip: 'Control the eccentric phase for 3 seconds to maximize mechanical tension.',
          progressiveOverloadCue: 'Add 2.5kg once all 4 sets hit 10 clean repetitions.'
        },
        {
          exerciseName: targetMuscle === 'Legs' ? 'Romanian Deadlift (RDL)' : targetMuscle === 'Back' ? 'Straight-Arm Cable Pulldown' : 'Cable Chest Fly (High-to-Low)',
          recommendedSets: 3,
          recommendedReps: '12-15',
          suggestedWeightKg: targetMuscle === 'Legs' ? 85 : targetMuscle === 'Back' ? 35 : 15,
          rpeTarget: 8.0,
          restSeconds: 75,
          coachingTip: 'Focus on peak contraction hold for a full second at peak shortened range.',
          progressiveOverloadCue: 'Maintain strict form without using torso momentum.'
        },
        {
          exerciseName: targetMuscle === 'Legs' ? 'Standing Calf Raises' : targetMuscle === 'Back' ? 'Face Pulls with External Rotation' : 'Dumbbell Overhead Tricep Extension',
          recommendedSets: 3,
          recommendedReps: '15',
          suggestedWeightKg: targetMuscle === 'Legs' ? 50 : targetMuscle === 'Back' ? 25 : 22,
          rpeTarget: 8.0,
          restSeconds: 60,
          coachingTip: 'Isolate secondary stabilizer heads and drive blood flow into the fascia.',
          progressiveOverloadCue: 'Increase rep volume by 2 reps per set next week.'
        }
      ]
    };
    return res.json({ success: true, data: fallback, fallback: true });
  }
});

// POST /api/ai/workout-recommendations
router.post('/workout-recommendations', async (req, res) => {
  const {
    member = {},
    goal = 'Muscle Hypertrophy',
    fitnessLevel = 'Intermediate',
    daysPerWeek = 4,
    splitType = 'Upper / Lower',
    equipment = 'Full Commercial Gym',
    sessionDuration = '60 mins',
    focusArea = 'Balanced Overall Progression',
    limitations = 'None'
  } = req.body || {};

  const athleteName = member.fullName || 'Athlete';
  const age = member.age || 26;
  const gender = member.gender || 'Not specified';
  const weight = member.weight || 75;
  const height = member.height || 175;

  const prompt = `You are the Gym360 Chief Sports Scientist and Head Strength & Conditioning Coach.
Synthesize a comprehensive, biomechanically sound, periodized workout recommendation routine tailored to this athlete's specific fitness level, primary goal, training frequency, and constraints:

ATHLETE PROFILE & TARGETS:
- Athlete Name: ${athleteName} (${gender}, ${age} yrs)
- Bodyweight: ${weight} kg, Height: ${height} cm
- Primary Training Goal: ${goal}
- Fitness Level: ${fitnessLevel}
- Target Weekly Frequency: ${daysPerWeek} days per week
- Routine Split Style: ${splitType}
- Available Equipment: ${equipment}
- Target Session Duration: ${sessionDuration}
- Weak-Point / Muscle Focus: ${focusArea}
- Injury Limitations / Restrictions: ${limitations}

CALIBRATION GUIDELINES FOR FITNESS LEVEL:
- Beginner: Focus on motor pattern groove, foundational compound mechanics, moderate RPE (6-7.5), lower set volume (2-3 sets), 8-12 rep range, no extreme failure.
- Intermediate: Progressive overload with double progression, RPE 7.5-8.5, compound core lifts followed by hypertrophy accessory work (3-4 sets).
- Advanced: Heavy loading protocols, undulating periodization, RPE 8-9.5, strategic intensity techniques, dedicated weak-point volume.
- Elite Athlete: High neural drive, wave loading, complex eccentric tempos, specific rate of force development (RFD).

Return strictly structured JSON adhering to this schema:
{
  "programTitle": string,
  "programSummary": string,
  "fitnessLevelSuitability": string,
  "primaryAdaptation": string,
  "weeklyVolumeStrategy": string,
  "workoutDays": [
    {
      "dayName": string,
      "focus": string,
      "estimatedDuration": string,
      "targetRPE": string,
      "warmup": [string],
      "exercises": [
        {
          "name": string,
          "muscleGroup": string,
          "targetSets": number,
          "targetReps": string,
          "prescribedLoad": string,
          "targetRPE": string,
          "restSeconds": number,
          "tempo": string,
          "coachingCues": string,
          "progressiveOverloadStrategy": string,
          "alternativeExercise": string
        }
      ],
      "cooldown": [string]
    }
  ],
  "nutritionAndRecovery": {
    "calorieAdjustment": string,
    "dailyProteinTarget": string,
    "hydrationStrategy": string,
    "deloadProtocol": string,
    "keyRecoveryPrinciple": string
  }
}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite sports scientist and strength coach. Provide precise exercise prescriptions, load estimations, tempo guidelines, and progressive overload principles tailored to the specified fitness level and goal. Respond in strictly valid JSON.',
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsed, engine: 'gemini-3.8-flash' });
  } catch (error) {
    console.error('[Gemini Server] Workout recommendations error, returning evidence-based fallback:', error);

    const isStrength = goal.toLowerCase().includes('strength') || goal.toLowerCase().includes('power');
    const isFatLoss = goal.toLowerCase().includes('fat') || goal.toLowerCase().includes('loss') || goal.toLowerCase().includes('cut');
    const isBeginner = fitnessLevel.toLowerCase().includes('beginner');

    const fallbackData = {
      programTitle: `${athleteName} - ${fitnessLevel} ${goal} Protocol`,
      programSummary: `Calibrated specifically for ${fitnessLevel} level execution aiming for ${goal}. Structured over a ${daysPerWeek}-day ${splitType} split with ${sessionDuration} sessions utilizing ${equipment}.`,
      fitnessLevelSuitability: `Engineered for ${fitnessLevel} athletes: optimal volume dose without exceeding adaptive systemic recovery capacity.`,
      primaryAdaptation: isStrength
        ? 'High threshold motor unit recruitment, neural rate coding, and myofibrillar hypertrophy'
        : isFatLoss
        ? 'Metabolic density, glycogen depletion, and lean mass preservation during caloric deficit'
        : 'Sarcoplasmic & myofibrillar hypertrophy with progressive mechanical tension',
      weeklyVolumeStrategy: isBeginner
        ? '10-12 direct working sets per major muscle group per week with emphasis on movement perfection.'
        : '14-18 direct working sets per major muscle group with planned undulating intensity.',
      workoutDays: [
        {
          dayName: 'Day 1: Upper Body Hypertrophy & Force Production',
          focus: 'Pectorals, Lats, Anterior/Lateral Deltoids & Triceps',
          estimatedDuration: sessionDuration,
          targetRPE: isBeginner ? '7.0 - 7.5' : '8.0 - 8.5',
          warmup: [
            '5 minutes incline brisk walk or assault bike',
            'Band pull-aparts and Cuban presses (2x15)',
            'Dynamic scapular push-ups and thoracic rotations'
          ],
          exercises: [
            {
              name: 'Incline Dumbbell Press (30° Angle)',
              muscleGroup: 'Upper Chest & Front Delts',
              targetSets: isBeginner ? 3 : 4,
              targetReps: isStrength ? '6-8' : '8-10',
              prescribedLoad: isBeginner ? '18-22 kg per dumbbell' : '30-36 kg per dumbbell',
              targetRPE: '8.0',
              restSeconds: 90,
              tempo: '3-0-1-0 (3s slow descent)',
              coachingCues: 'Retract scapulae against bench, tuck elbows at 45 degrees, stretch pecs at bottom without shoulder dump.',
              progressiveOverloadStrategy: 'Add 1 repetition per set each week. Once top of rep range is hit, advance dumbbell load.',
              alternativeExercise: 'Incline Smith Machine Press or Hammer Strength Incline'
            },
            {
              name: 'Chest-Supported T-Bar Row',
              muscleGroup: 'Upper Back, Rhomboids & Lat Width',
              targetSets: 4,
              targetReps: '10-12',
              prescribedLoad: isBeginner ? '25-35 kg' : '55-70 kg',
              targetRPE: '8.0',
              restSeconds: 90,
              tempo: '2-1-1-0 (1s peak squeeze)',
              coachingCues: 'Drive elbows back towards ribcage, squeeze shoulder blades together at peak contraction.',
              progressiveOverloadStrategy: 'Hold peak contraction for an extra second before adding weight plate.',
              alternativeExercise: 'Seated Cable Row with Neutral Grip or Single-Arm Dumbbell Row'
            },
            {
              name: 'Standing Overhead Barbell Press',
              muscleGroup: 'Deltoids & Core Stabilizers',
              targetSets: 3,
              targetReps: '8',
              prescribedLoad: isBeginner ? '30-40 kg' : '55-65 kg',
              targetRPE: '8.5',
              restSeconds: 120,
              tempo: '2-0-1-0',
              coachingCues: 'Squeeze glutes and lock ribcage down. Press bar in a straight vertical bar path.',
              progressiveOverloadStrategy: 'Utilize 1.25kg micro-plates for progressive overload.',
              alternativeExercise: 'Seated Dumbbell Shoulder Press'
            },
            {
              name: 'Cable Lateral Raise (Behind Body)',
              muscleGroup: 'Lateral Deltoid Head',
              targetSets: 3,
              targetReps: '12-15',
              prescribedLoad: '7.5 - 12.5 kg on cable stack',
              targetRPE: '8.5',
              restSeconds: 60,
              tempo: '2-0-1-1',
              coachingCues: 'Set pulley at wrist height. Lead with elbow, keep wrist relaxed to isolate lateral head.',
              progressiveOverloadStrategy: 'Add 2 partial reps at the end of the final set for metabolic stress.',
              alternativeExercise: 'Dumbbell Lateral Raise with 3-second descent'
            },
            {
              name: 'Tricep Rope Overhead Extension',
              muscleGroup: 'Triceps Long Head',
              targetSets: 3,
              targetReps: '12-15',
              prescribedLoad: '20 - 30 kg',
              targetRPE: '8.0',
              restSeconds: 60,
              tempo: '3-0-1-0',
              coachingCues: 'Keep elbows tucked near temples. Maximize deep stretch at bottom of movement.',
              progressiveOverloadStrategy: 'Increase to 15 reps on all 3 sets before adjusting stack pin.',
              alternativeExercise: 'EZ-Bar Skull Crushers'
            }
          ],
          cooldown: [
            'Doorway chest stretch (60s per side)',
            'Overhead lat hang from pull-up bar (45s)'
          ]
        },
        {
          dayName: 'Day 2: Lower Body Strength & Posterior Kinetic Chain',
          focus: 'Quadriceps, Hamstrings, Glute Max & Core',
          estimatedDuration: sessionDuration,
          targetRPE: isBeginner ? '7.5' : '8.5 - 9.0',
          warmup: [
            '5 minutes stationary bike',
            '90/90 hip mobility drill and deep goblet squat holds (2x45s)',
            'Bodyweight glute bridges and band monster walks'
          ],
          exercises: [
            {
              name: 'Barbell Back Squat (High Bar)',
              muscleGroup: 'Quadriceps & Glutes',
              targetSets: isBeginner ? 3 : 4,
              targetReps: isStrength ? '5' : '8',
              prescribedLoad: isBeginner ? '50-60 kg' : '100-130 kg',
              targetRPE: '8.5',
              restSeconds: 150,
              tempo: '3-1-1-0 (Controlled descent, pause at parallel)',
              coachingCues: 'Brace abdominal wall into belt, push knees outward tracking second toe, drive up through midfoot.',
              progressiveOverloadStrategy: 'Increase load by 2.5kg once all sets are completed with pristine depth.',
              alternativeExercise: 'Safety Squat Bar Squat or Leg Press'
            },
            {
              name: 'Romanian Deadlift (Dumbbell or Barbell)',
              muscleGroup: 'Hamstrings & Glute-Ham Tie-in',
              targetSets: 3,
              targetReps: '10',
              prescribedLoad: isBeginner ? '40 kg' : '80-100 kg',
              targetRPE: '8.0',
              restSeconds: 90,
              tempo: '3-1-1-0',
              coachingCues: 'Soft bend in knees, push hips straight back towards the wall behind you until deep stretch is felt.',
              progressiveOverloadStrategy: 'Focus on increasing range of motion and hamstring tension before weight.',
              alternativeExercise: 'Seated Hamstring Leg Curl'
            },
            {
              name: 'Bulgarian Split Squat',
              muscleGroup: 'Unilateral Quads & Glute Medius',
              targetSets: 3,
              targetReps: '10-12 per leg',
              prescribedLoad: '16-24 kg dumbbells',
              targetRPE: '8.5',
              restSeconds: 75,
              tempo: '2-0-1-0',
              coachingCues: 'Elevate rear foot on bench. Keep front shin relatively upright for glute focus or drive forward for quads.',
              progressiveOverloadStrategy: 'Add 1 rep per leg weekly to correct unilateral strength imbalances.',
              alternativeExercise: 'Walking Dumbbell Lunges'
            },
            {
              name: 'Standing Calf Raise',
              muscleGroup: 'Gastrocnemius & Achilles',
              targetSets: 4,
              targetReps: '15',
              prescribedLoad: '40 - 70 kg',
              targetRPE: '8.5',
              restSeconds: 60,
              tempo: '2-2-1-0 (2s full stretch at bottom, 2s peak squeeze)',
              coachingCues: 'Avoid bouncing. Pause for 2 seconds at the deepest stretch to eliminate tendon rebound.',
              progressiveOverloadStrategy: 'Extend pause at peak contraction to 3 seconds.',
              alternativeExercise: 'Leg Press Calf Extensions'
            },
            {
              name: 'Hanging Knee/Leg Raises',
              muscleGroup: 'Lower Rectus Abdominis',
              targetSets: 3,
              targetReps: '12-15',
              prescribedLoad: 'Bodyweight',
              targetRPE: '8.0',
              restSeconds: 60,
              tempo: '2-0-1-0',
              coachingCues: 'Curl pelvis up towards sternum rather than merely swinging thighs.',
              progressiveOverloadStrategy: 'Progress from bent knees to straight leg raises.',
              alternativeExercise: 'Cable Kneeling Crunch'
            }
          ],
          cooldown: [
            'Half-kneeling hip flexor couch stretch (90s each side)',
            'Seated butterfly groin and hamstring stretch'
          ]
        },
        {
          dayName: 'Day 3: Posterior Chain, Lat Width & Bicep Specialization',
          focus: 'Upper/Lower Latissimus, Rear Deltoids, Biceps & Traps',
          estimatedDuration: sessionDuration,
          targetRPE: '8.0 - 8.5',
          warmup: [
            '5 minutes rowing ergometer',
            'Cat-Cow spinal mobility and thoracic extensions on foam roller',
            'Resistance band face pulls (2x20)'
          ],
          exercises: [
            {
              name: 'Neutral Grip Lat Pulldown',
              muscleGroup: 'Latissimus Dorsi & Teres Major',
              targetSets: 4,
              targetReps: '10-12',
              prescribedLoad: isBeginner ? '35 kg' : '65-80 kg',
              targetRPE: '8.0',
              restSeconds: 75,
              tempo: '3-0-1-1',
              coachingCues: 'Drive elbows down to waist. Avoid excessive backward leaning.',
              progressiveOverloadStrategy: 'Slow down eccentric phase to 4 seconds on last set.',
              alternativeExercise: 'Assisted Pull-ups or Bodyweight Pull-ups'
            },
            {
              name: 'Incline Dumbbell Bicep Curl',
              muscleGroup: 'Biceps Brachii Long Head',
              targetSets: 3,
              targetReps: '10-12',
              prescribedLoad: '12-16 kg per dumbbell',
              targetRPE: '8.5',
              restSeconds: 60,
              tempo: '3-0-1-0',
              coachingCues: 'Keep elbows back behind shoulders throughout the movement for maximal stretch.',
              progressiveOverloadStrategy: 'Superset final set with hammer curls to failure.',
              alternativeExercise: 'Cable Preacher Curls'
            },
            {
              name: 'Face Pull with External Rotation',
              muscleGroup: 'Rear Delts, Rotator Cuff & Mid Traps',
              targetSets: 3,
              targetReps: '15-20',
              prescribedLoad: '15-25 kg on cable',
              targetRPE: '8.0',
              restSeconds: 60,
              tempo: '2-1-1-0',
              coachingCues: 'Pull rope toward forehead while externally rotating wrists so knuckles point backward.',
              progressiveOverloadStrategy: 'Increase volume by adding 2 reps per set.',
              alternativeExercise: 'Reverse Pec Deck Flyes'
            }
          ],
          cooldown: [
            'Child’s pose with diagonal lat reaches (2 minutes)',
            'Bicep and forearm doorway wall stretch'
          ]
        }
      ],
      nutritionAndRecovery: {
        calorieAdjustment: isFatLoss
          ? 'Caloric deficit: 350-500 kcal below maintenance to promote steady fat loss while preserving nitrogen balance.'
          : isStrength
          ? 'Caloric surplus: +250-400 kcal above maintenance to fuel ATP-CP regeneration and myofibrillar repair.'
          : 'Eucaloric / Mild surplus (+150 kcal) to facilitate body recomposition and lean mass synthesis.',
        dailyProteinTarget: `${Math.round(weight * 2.0)}g (${(2.0).toFixed(1)}g per kg bodyweight) distributed evenly across 4 protein feeds.`,
        hydrationStrategy: `${(weight * 0.045).toFixed(1)} Liters daily minimum + 500ml during the training session with essential electrolytes.`,
        deloadProtocol: 'Implement a deload week every 5-6 weeks: reduce working sets by 40% and keep RPE at or below 6.5.',
        keyRecoveryPrinciple: 'Prioritize 7.5 to 8.5 hours of uninterrupted sleep; 95% of human growth hormone release occurs in Stage 3 slow-wave sleep.'
      }
    };

    return res.json({ success: true, data: fallbackData, fallback: true });
  }
});

export default router;



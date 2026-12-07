import axios from 'axios';

const API_BASE = '/api/ai';

export const getWorkoutPlan = async (memberData) => {
  try {
    const response = await axios.post(`${API_BASE}/workout-plan`, memberData);
    if (response.data && response.data.data) {
      return response.data.data;
    }
  } catch (err) {
    console.warn('Backend AI workout plan route fallback:', err);
  }

  // Guaranteed fallback plan if server/network is offline
  const isWeightLoss = memberData.goal === 'Weight Loss';
  return {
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
        { time: '08:00 AM', label: 'Power Breakfast', description: '3 Whole Eggs scrambled with spinach, 1 cup rolled oats with fresh blueberries.', visualQuery: 'oatmeal eggs breakfast' },
        { time: '01:00 PM', label: 'Fuel Lunch', description: 'Grilled chicken breast or tofu (200g), steamed broccoli, sweet potatoes or brown rice.', visualQuery: 'grilled chicken healthy lunch' },
        { time: '05:00 PM', label: 'Pre-Workout Fuel', description: '1 Scoop Whey Protein Isolate with almond milk and 1 medium banana.', visualQuery: 'protein smoothie shake' },
        { time: '08:30 PM', label: 'Recovery Dinner', description: 'Baked salmon or paneer stir-fry with mixed vegetables and quinoa.', visualQuery: 'salmon quinoa dinner' }
      ]
    }
  };
};

export const getAICoachResponse = async (prompt) => {
  try {
    const response = await axios.post(`${API_BASE}/coach`, { prompt });
    if (response.data && response.data.text) {
      return response.data.text;
    }
  } catch (err) {
    console.warn('Backend AI Coach route fallback:', err);
  }

  return 'Recommended protocol: Focus on progressive overload across 4 sets of 8-12 reps per movement, maintain 1.6-2.2g protein per kg of bodyweight, and allow 48h rest intervals between identical muscle groups for maximal protein synthesis.';
};

export const generateAIWorkout = async ({ member, fitnessGoals, pastPerformance, preferences }) => {
  try {
    const response = await axios.post(`${API_BASE}/workout-generator`, {
      member,
      fitnessGoals,
      pastPerformance,
      preferences
    });

    if (response.data?.data) {
      return response.data.data;
    }
  } catch (err) {
    console.warn('Backend workout-generator route offline, using client-side sports science fallback:', err);
  }

  // Robust client-side fallback
  const isStrength = (member?.goal || '').toLowerCase().includes('power') || (member?.goal || '').toLowerCase().includes('strength');

  return {
    programTitle: `${member?.fullName || 'Athlete'} - ${isStrength ? 'High-Performance Strength & Hypertrophy Program' : 'Lean Conditioning & Progressive Overload Protocol'}`,
    programSummary: `Custom generated for ${member?.fullName || 'the member'} factoring in ${pastPerformance?.adherenceScore || 95}% past attendance consistency, current weight (${member?.weight || 75}kg), and compound movement proficiency.`,
    targetAdaptation: isStrength ? 'Maximal motor unit recruitment, neural adaptation, and myofibrillar growth' : 'Metabolic conditioning, work capacity expansion, and muscle definition',
    pastPerformanceAnalysis: {
      strengthsIdentified: [
        `High consistency adherence rate (${pastPerformance?.adherenceScore || 95}%)`,
        'Demonstrated competence in foundational compound exercises',
        'Strong recovery response to 72-hour split rotations'
      ],
      weakPointsToAddress: [
        'End-range lockout velocity on heavy pushing',
        'Accessory posterior chain volume balance'
      ],
      readinessAssessment: 'Optimal readiness. Primed for overload progression over the next 4-week block.'
    },
    workoutDays: [
      {
        dayName: 'Day 1: Heavy Push & Anterior Kinetic Chain',
        dayFocus: 'Chest, Shoulders & Tricep Force Production',
        estimatedDuration: preferences?.workoutDuration || '60 mins',
        targetIntensity: 'High (RPE 8-9)',
        warmup: [
          '5 mins incline treadmill walk or light rowing',
          'Band pull-aparts and external shoulder rotations (2x15)',
          'Dynamic chest openers and scapular push-ups'
        ],
        exercises: [
          {
            name: 'Competition Barbell Bench Press',
            muscleGroup: 'Chest & Anterior Deltoids',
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
        estimatedDuration: preferences?.workoutDuration || '60 mins',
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
        estimatedDuration: preferences?.workoutDuration || '60 mins',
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
};

export const getWorkoutRecommendations = async ({
  member = {},
  goal = 'Muscle Hypertrophy',
  fitnessLevel = 'Intermediate',
  daysPerWeek = 4,
  splitType = 'Upper / Lower',
  equipment = 'Full Commercial Gym',
  sessionDuration = '60 mins',
  focusArea = 'Balanced Overall Progression',
  limitations = 'None'
}) => {
  try {
    const response = await axios.post(`${API_BASE}/workout-recommendations`, {
      member,
      goal,
      fitnessLevel,
      daysPerWeek,
      splitType,
      equipment,
      sessionDuration,
      focusArea,
      limitations
    });

    if (response.data?.data) {
      return {
        ...response.data.data,
        source: response.data.fallback ? 'Local Evidence-Based Fallback' : 'Gemini 3.8 Flash'
      };
    }
  } catch (err) {
    console.warn('Backend workout-recommendations route fallback:', err?.message || err);
  }

  // Client-side fallback if server fails
  const athleteName = member.fullName || 'Athlete';
  const weight = Number(member.weight) || 75;
  const isStrength = goal.toLowerCase().includes('strength') || goal.toLowerCase().includes('power');
  const isFatLoss = goal.toLowerCase().includes('fat') || goal.toLowerCase().includes('loss') || goal.toLowerCase().includes('cut');

  return {
    source: 'Local Evidence-Based Fallback',
    programTitle: `${athleteName} - ${fitnessLevel} ${goal} Protocol`,
    programSummary: `Periodized ${splitType} routine tailored for ${fitnessLevel} level aiming for ${goal}. Calibrated with ${daysPerWeek} training days and ${sessionDuration} durations utilizing ${equipment}.`,
    fitnessLevelSuitability: `Specifically modulated for ${fitnessLevel} athletic readiness, providing optimal stimulus-to-fatigue ratio.`,
    primaryAdaptation: isStrength
      ? 'Maximal strength expression, neural drive, and myofibrillar hypertrophy'
      : isFatLoss
      ? 'Metabolic conditioning, muscle retention, and energy expenditure'
      : 'Targeted muscle hypertrophy with mechanical tension and metabolic stress',
    weeklyVolumeStrategy: `${daysPerWeek} training days per week with 12-16 effective sets per muscle group.`,
    workoutDays: [
      {
        dayName: 'Day 1: Upper Body Strength & Hypertrophy',
        focus: 'Chest, Back, Shoulders & Arms',
        estimatedDuration: sessionDuration,
        targetRPE: '8.0 - 8.5',
        warmup: [
          '5 minutes assault bike or row',
          'Band pull-aparts and shoulder dislocates (2x15)',
          'Scapular push-ups and dynamic arm circles'
        ],
        exercises: [
          {
            name: 'Incline Dumbbell Press (30° Angle)',
            muscleGroup: 'Upper Chest & Front Deltoid',
            targetSets: 4,
            targetReps: '8-10',
            prescribedLoad: '28-34 kg dumbbells',
            targetRPE: '8.0',
            restSeconds: 90,
            tempo: '3-0-1-0 (Controlled descent)',
            coachingCues: 'Retract shoulder blades, keep 45-degree elbow tuck, stretch pecs at bottom.',
            progressiveOverloadStrategy: 'Add 1 rep per set weekly until 4x10 is achieved, then bump weight.',
            alternativeExercise: 'Incline Barbell Bench Press'
          },
          {
            name: 'Chest-Supported Row',
            muscleGroup: 'Upper Back, Rhomboids & Lat Width',
            targetSets: 4,
            targetReps: '10-12',
            prescribedLoad: '50-65 kg',
            targetRPE: '8.0',
            restSeconds: 90,
            tempo: '2-1-1-0 (1s peak squeeze)',
            coachingCues: 'Drive elbows back, squeeze scapulae together at peak contraction.',
            progressiveOverloadStrategy: 'Increase pause duration at contraction to 2 seconds.',
            alternativeExercise: 'Seated Cable Row'
          },
          {
            name: 'Overhead Dumbbell Shoulder Press',
            muscleGroup: 'Deltoids & Triceps',
            targetSets: 3,
            targetReps: '8-10',
            prescribedLoad: '20-26 kg dumbbells',
            targetRPE: '8.5',
            restSeconds: 90,
            tempo: '2-0-1-0',
            coachingCues: 'Brace core, press dumbbells upward in slight inward arc without locking out abruptly.',
            progressiveOverloadStrategy: 'Add 2kg per dumbbell when all sets hit 10 reps cleanly.',
            alternativeExercise: 'Standing Barbell Overhead Press'
          },
          {
            name: 'Cable Lateral Raise',
            muscleGroup: 'Lateral Deltoids',
            targetSets: 3,
            targetReps: '12-15',
            prescribedLoad: '10-15 kg on stack',
            targetRPE: '8.5',
            restSeconds: 60,
            tempo: '2-0-1-1',
            coachingCues: 'Lead with elbows, keep wrist below elbow joint for maximum isolation.',
            progressiveOverloadStrategy: 'Execute 3 bottom-half partials on final set.',
            alternativeExercise: 'Dumbbell Lateral Raise'
          },
          {
            name: 'Tricep Rope Pushdown',
            muscleGroup: 'Triceps Lateral & Medial Heads',
            targetSets: 3,
            targetReps: '12-15',
            prescribedLoad: '25-35 kg',
            targetRPE: '8.0',
            restSeconds: 60,
            tempo: '2-0-1-1',
            coachingCues: 'Flare rope outward at bottom of contraction for maximum tricep squeeze.',
            progressiveOverloadStrategy: 'Advance pin on weight stack when 15 reps are hit on all sets.',
            alternativeExercise: 'EZ-Bar Skull Crushers'
          }
        ],
        cooldown: [
          'Doorway pectoral stretch (60s each side)',
          'Overhead triceps stretch with deep breathing'
        ]
      },
      {
        dayName: 'Day 2: Lower Body Power & Posterior Chain',
        focus: 'Quadriceps, Hamstrings, Glute Max & Core',
        estimatedDuration: sessionDuration,
        targetRPE: '8.5',
        warmup: [
          '5 minutes stationary bike',
          '90/90 hip mobility drill and deep goblet squat holds',
          'Bodyweight glute bridges and band monster walks'
        ],
        exercises: [
          {
            name: 'Barbell Back Squat',
            muscleGroup: 'Quadriceps & Gluteus Maximus',
            targetSets: 4,
            targetReps: '6-8',
            prescribedLoad: '90-120 kg',
            targetRPE: '8.5',
            restSeconds: 150,
            tempo: '3-1-1-0 (3s eccentric, pause in hole)',
            coachingCues: 'Brace abdominal wall into belt, push knees outward tracking toes, hit parallel depth.',
            progressiveOverloadStrategy: 'Add 2.5kg each week as long as RPE remains under 9.',
            alternativeExercise: 'Leg Press or Hack Squat'
          },
          {
            name: 'Romanian Deadlift (RDL)',
            muscleGroup: 'Hamstrings & Posterior Chain',
            targetSets: 3,
            targetReps: '10',
            prescribedLoad: '80-100 kg',
            targetRPE: '8.0',
            restSeconds: 90,
            tempo: '3-1-1-0',
            coachingCues: 'Push hips back towards wall, maintain neutral cervical spine, feel deep hamstring stretch.',
            progressiveOverloadStrategy: 'Add 1 rep per set next week.',
            alternativeExercise: 'Lying Hamstring Leg Curl'
          },
          {
            name: 'Bulgarian Split Squat',
            muscleGroup: 'Unilateral Quads & Glute Medius',
            targetSets: 3,
            targetReps: '10 per leg',
            prescribedLoad: '18-24 kg dumbbells',
            targetRPE: '8.5',
            restSeconds: 75,
            tempo: '2-0-1-0',
            coachingCues: 'Elevate rear foot, keep front heel planted, descend under control.',
            progressiveOverloadStrategy: 'Add 2 reps per leg before advancing dumbbell load.',
            alternativeExercise: 'Walking Lunges'
          },
          {
            name: 'Standing Calf Raise',
            muscleGroup: 'Gastrocnemius & Soleus',
            targetSets: 4,
            targetReps: '15',
            prescribedLoad: '50-70 kg',
            targetRPE: '8.5',
            restSeconds: 60,
            tempo: '2-2-1-0 (2s full stretch at bottom)',
            coachingCues: 'Pause 2 seconds at the deepest stretch to eliminate Achilles tendon spring.',
            progressiveOverloadStrategy: 'Extend pause at bottom to 3 seconds.',
            alternativeExercise: 'Seated Calf Raise'
          }
        ],
        cooldown: [
          'Couch stretch for hip flexors (90s each side)',
          'Pigeon stretch for glute release'
        ]
      }
    ],
    nutritionAndRecovery: {
      calorieAdjustment: isFatLoss
        ? 'Target 400 kcal deficit with high protein to protect lean mass.'
        : isStrength
        ? 'Target +300 kcal surplus to support neural recovery and tissue synthesis.'
        : 'Eucaloric with slight surplus on training days for lean gains.',
      dailyProteinTarget: `${Math.round(weight * 2.0)}g (${(2.0).toFixed(1)}g per kg bodyweight)`,
      hydrationStrategy: `${(weight * 0.045).toFixed(1)} Liters daily minimum + intra-workout electrolytes.`,
      deloadProtocol: 'Deload every 6th week by cutting total volume by 40% and keeping RPE ≤ 6.5.',
      keyRecoveryPrinciple: 'Aim for 7.5 - 8.5 hours of sleep; growth hormone peak occurs during deep sleep.'
    }
  };
};


const express = require('express');
const router = express.Router();

const calculateDietPlan = (weight, height, age, gender, activityLevel, goal) => {
    // Simple BMR Calculation (Mifflin-St Jeor Equation)
    let bmr;
    if (gender === 'male') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    // Activity Multiplier
    const activityMultipliers = {
        sedentary: 1.2,
        lightly_active: 1.375,
        moderately_active: 1.55,
        very_active: 1.725,
    };

    const tdee = bmr * (activityMultipliers[activityLevel] || 1.2);

    // Goal Adjustment
    let targetCalories = tdee;
    if (goal === 'lose_weight') targetCalories -= 500;
    else if (goal === 'gain_weight') targetCalories += 500;

    // Meal Suggestions (Detailed)
    const dietPlans = {
        lose_weight: {
            breakfast: { time: '8:00 AM', meal: 'Oatmeal with berries and nuts', details: '1/2 cup rolled oats, 1/2 cup almond milk, 1/4 cup blueberries, 10 almonds' },
            snack1: { time: '10:30 AM', meal: 'Apple & Green Tea', details: '1 medium apple, 1 cup green tea (no sugar)' },
            lunch: { time: '1:30 PM', meal: 'Grilled Chicken Salad', details: '150g grilled breast, 2 cups mixed greens, 1tbsp olive oil dressing' },
            snack2: { time: '4:30 PM', meal: 'Greek Yogurt', details: '1 cup low-fat Greek yogurt' },
            dinner: { time: '7:30 PM', meal: 'Steamed Fish & Veggies', details: '150g white fish, 1 cup steamed broccoli/carrots' }
        },
        maintain_weight: {
            breakfast: { time: '8:00 AM', meal: 'Avocado Toast & Eggs', details: '2 slices whole grain toast, 1/2 avocado, 2 boiled eggs' },
            snack1: { time: '10:30 AM', meal: 'Banana & Almonds', details: '1 medium banana, 15 almonds' },
            lunch: { time: '1:30 PM', meal: 'Turkey Sandwich', details: 'Whole grain bread, 100g turkey breast, lettuce, tomato, mustard' },
            snack2: { time: '4:30 PM', meal: 'Fruit Salad', details: '1 cup mixed seasonal fruits' },
            dinner: { time: '7:30 PM', meal: 'Pasta with Meat Sauce', details: '1 cup whole wheat pasta, 100g lean ground beef/turkey tomato sauce' }
        },
        gain_weight: {
            breakfast: { time: '8:00 AM', meal: 'Power Smoothie', details: '2 bananas, 2tbsp peanut butter, 1 scoop protein powder, 1 cup whole milk' },
            snack1: { time: '10:30 AM', meal: 'Trail Mix', details: '1/2 cup mixed nuts and dried fruits' },
            lunch: { time: '1:30 PM', meal: 'Chicken & Rice Bowl', details: '200g chicken thigh, 1.5 cups brown rice, 1/2 avocado, 1/2 cup black beans' },
            snack2: { time: '4:30 PM', meal: 'Protein Bar & Shake', details: '1 high-protein bar, 1 cup milk/shake' },
            dinner: { time: '7:30 PM', meal: 'Steak & Potatoes', details: '200g beef steak, 2 medium baked potatoes, 1 cup green beans' }
        }
    };

    // Exercises (Detailed)
    const exercises = {
        lose_weight: [
            { name: 'Warm-up', duration: '5-10 mins', details: 'Jumping jacks, high knees' },
            { name: 'Jogging / Brisk Walk', duration: '30 mins', details: 'Maintain steady pace, heart rate 120-140 bpm' },
            { name: 'HIIT Circuit', duration: '15 mins', details: '30s burpees, 30s rest, 30s mountain climbers, 30s rest (repeat 5x)' },
            { name: 'Cool down', duration: '5 mins', details: 'Static stretching (hamstrings, quads)' }
        ],
        maintain_weight: [
            { name: 'Yoga / Mobility', duration: '20 mins', details: 'Sun salutations, warrior poses' },
            { name: 'Moderate Resistance', duration: '30 mins', details: 'Bodyweight squats (3x15), Pushups (3x10), Lunges (3x12)' },
            { name: 'Light Cardio', duration: '15 mins', details: 'Cycling or fast walking' }
        ],
        gain_weight: [
            { name: 'Warm-up', duration: '10 mins', details: 'Dynamic stretching, arm circles' },
            { name: 'Compound Lifts', duration: '45 mins', details: 'Squats (4x8), Deadlifts (4x8), Bench Press (4x8-10)' },
            { name: 'Accessory Work', duration: '20 mins', details: 'Dumbbell rows (3x12), Shoulder press (3x10), Bicep curls (3x12)' }
        ]
    };

    return {
        bmi: (weight / ((height / 100) ** 2)).toFixed(2),
        targetCalories: Math.round(targetCalories),
        plan: dietPlans[goal],
        exercises: exercises[goal]
    };
};

router.post('/calculate', async (req, res) => {
    const weight = Number(req.body.weight);
    const height = Number(req.body.height);
    const age = Number(req.body.age);
    const { gender, activityLevel, goal } = req.body;

    if (!weight || !height || !age || weight <= 0 || height <= 0 || age <= 0) {
        return res.status(400).json({ msg: 'Valid height, weight, and age are required' });
    }

    if (!['lose_weight', 'maintain_weight', 'gain_weight'].includes(goal)) {
        return res.status(400).json({ msg: 'Invalid goal selected' });
    }

    try {
        const result = calculateDietPlan(weight, height, age, gender, activityLevel, goal);
        res.json(result);
    } catch (err) {
        console.error('Planner calculate error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;

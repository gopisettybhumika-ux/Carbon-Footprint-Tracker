/**
 * Rule-based AI-style EcoBot engine that answers environmental questions
 * and uses the user's live footprint context for personalized guidance.
 */

export const QUICK_CHAT_PROMPTS = [
  'How can I lower my footprint?',
  'Explain my Green Score',
  'Why is my top category high?',
  'Car vs Bus vs Train impact',
  'How does electricity affect CO₂?',
  'Tips to cut food emissions',
];

export function generateEcoBotReply(question, context = {}) {
  const q = (question || '').toLowerCase().trim();
  const { currentResult, userName = 'there', monthlyGoalKg = 250 } = context;

  if (!q) {
    return 'Ask me anything about reducing your carbon footprint, understanding your Green Score, transport choices, energy saving, or low-carbon food habits!';
  }

  // Personalized summary query
  if (
    q.includes('my footprint') ||
    q.includes('my score') ||
    q.includes('green score') ||
    q.includes('highest') ||
    q.includes('top category') ||
    q.includes('lower my')
  ) {
    if (!currentResult) {
      return 'Head over to the Carbon Calculator to enter your daily travel, electricity, and diet details—then I can give you tailored advice based on your numbers!';
    }
    const { breakdown, highestCategory, greenScore, impact } = currentResult;
    const monthly = breakdown.monthly.total;
    const goalDiff = (monthly - monthlyGoalKg).toFixed(1);
    const goalNote =
      monthly <= monthlyGoalKg
        ? `You're currently ${Math.abs(goalDiff)} kg below your ${monthlyGoalKg} kg/month goal—great momentum!`
        : `You're ${goalDiff} kg above your ${monthlyGoalKg} kg/month target.`;

    const categoryAdvice = {
      travel:
        'Switching even 2–3 car days per week to bus, train, or cycling can cut your transport emissions dramatically.',
      electricity:
        'Focus on cooling/heating efficiency, LED lighting, and unplugging standby electronics to trim kWh usage.',
      food:
        'Try swapping red-meat meals for plant-forward dishes twice a week and planning groceries to avoid food waste.',
    };

    return `Hi ${userName}! Your current estimate is ${monthly} kg CO₂e/month (${impact.level}) with a Green Score of ${greenScore}/100. Your biggest source is ${highestCategory.label} (${highestCategory.value} kg/month). ${categoryAdvice[highestCategory.key]} ${goalNote}`;
  }

  if (q.includes('car') || q.includes('bus') || q.includes('train') || q.includes('bicycle') || q.includes('transport') || q.includes('travel')) {
    return 'Transport emission estimates per km vary sharply by mode: a solo car (~0.192 kg CO₂e/km) emits over 4× more than a train (~0.041 kg/km) and over 2× more than a public bus (~0.089 kg/km), while cycling and walking produce 0 direct tailpipe emissions. Shifting short trips (<5 km) to walking or biking is one of the fastest carbon wins.';
  }

  if (q.includes('electric') || q.includes('kwh') || q.includes('power') || q.includes('ac') || q.includes('energy')) {
    return 'Electricity emissions depend on how many kWh you use and your local grid mix (EcoTrack defaults to 0.475 kg CO₂e/kWh, which you can customize). Raising AC setpoints by 1–2°C, switching to LEDs, air-drying laundry, and using smart strips for idle devices typically reduce home power bills by 10–25%.';
  }

  if (q.includes('food') || q.includes('diet') || q.includes('vegan') || q.includes('vegetarian') || q.includes('meat') || q.includes('waste')) {
    return 'Food habits shape ~26–30% of global emissions. On average daily estimates, plant-based diets (~2.89 kg CO₂e/day) and vegetarian diets (~3.81 kg/day) are much lower than high-meat diets (~7.19 kg/day). Even without changing your whole diet, reducing food waste and having 2 plant-based days a week saves significant CO₂e.';
  }

  if (q.includes('factor') || q.includes('accurate') || q.includes('formula') || q.includes('calculate') || q.includes('assumption')) {
    return 'EcoTrack calculates estimates transparently: Travel = Distance × Vehicle Factor; Electricity = kWh × Grid Factor; Food = Daily Diet Estimate. Because real-world emissions vary by vehicle model, local power grid, and food sourcing, these numbers are planning estimates—and you can tweak the emission factors right inside the Calculator!';
  }

  if (q.includes('pdf') || q.includes('report') || q.includes('export')) {
    return 'You can download a formatted PDF report anytime from the Dashboard using the "Download PDF Report" button. It includes your monthly/weekly/daily totals, category breakdown, Green Score, methodology assumptions, and top recommendations.';
  }

  return 'Great question! To reduce your personal carbon footprint most effectively, focus on three levers: (1) shift solo car trips toward transit, carpooling, or cycling, (2) trim peak electricity use with LEDs and efficient climate control, and (3) reduce food waste while adding more plant-based meals. Try asking me about your "Green Score" or "Car vs Bus vs Train impact"!';
}

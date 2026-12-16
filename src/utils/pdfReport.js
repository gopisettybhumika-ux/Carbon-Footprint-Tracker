import { jsPDF } from 'jspdf';
import { DIET_OPTIONS, METHODOLOGY_ASSUMPTIONS, VEHICLE_OPTIONS } from '../data/emissionFactors.js';
import { ECO_TIPS } from '../data/ecoTips.js';

export function downloadFootprintPdf({ entry, profile, comparison }) {
  if (!entry?.result) return;

  const { result, date } = entry;
  const { breakdown, greenScore, impact, highestCategory, inputs, factorsApplied } = result;
  const vehicleLabel =
    VEHICLE_OPTIONS.find((v) => v.id === inputs.vehicleType)?.label || inputs.vehicleType;
  const dietLabel = DIET_OPTIONS.find((d) => d.id === inputs.dietType)?.label || inputs.dietType;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  // Header band
  doc.setFillColor(27, 67, 50); // Forest Green #1B4332
  doc.rect(0, 0, pageWidth, 92, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('EcoTrack - Carbon Footprint Report', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(216, 243, 220); // Light Green #D8F3DC
  doc.text(
    `Prepared for: ${profile?.name || 'EcoTrack User'}   |   Generated: ${new Date(
      date || Date.now()
    ).toLocaleDateString()}`,
    40,
    66
  );

  y = 122;
  doc.setTextColor(27, 67, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. Executive Summary (Estimated Emissions)', 40, y);

  y += 18;
  doc.setDrawColor(149, 213, 178);
  doc.setFillColor(246, 252, 248);
  doc.roundedRect(40, y, pageWidth - 80, 74, 6, 6, 'FD');

  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Monthly Total: ${breakdown.monthly.total} kg CO2e`, 56, y + 24);
  doc.text(`Weekly Total: ${breakdown.weekly.total} kg CO2e`, 245, y + 24);
  doc.text(`Daily Total: ${breakdown.daily.total} kg CO2e`, 415, y + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Green Score: ${greenScore} / 100`, 56, y + 48);
  doc.text(`Impact Level: ${impact.level} (${impact.badge})`, 200, y + 48);
  doc.text(`Top Category: ${highestCategory.label}`, 400, y + 48);

  y += 96;

  if (comparison) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    const sign = comparison.differenceKg > 0 ? '+' : '';
    doc.text(
      `Month-over-Month Change: ${sign}${comparison.differenceKg} kg CO2e (${sign}${comparison.percentChange}%) vs previous entry (${comparison.previousMonthly} kg)`,
      40,
      y
    );
    y += 24;
  }

  y += 6;
  doc.setTextColor(27, 67, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. Activity Inputs & Emission Breakdown', 40, y);

  y += 18;
  doc.setTextColor(55, 65, 81);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const rows = [
    `Transportation: ${vehicleLabel}, ${inputs.dailyDistanceKm} km/day (Factor: ${factorsApplied.vehicleFactor} kg CO2e/km)`,
    `   -> Daily: ${breakdown.daily.travel} kg  |  Weekly: ${breakdown.weekly.travel} kg  |  Monthly: ${breakdown.monthly.travel} kg CO2e`,
    `Electricity: ${inputs.monthlyElectricityKwh} kWh/month (Grid Factor: ${factorsApplied.gridFactor} kg CO2e/kWh)`,
    `   -> Daily: ${breakdown.daily.electricity} kg  |  Weekly: ${breakdown.weekly.electricity} kg  |  Monthly: ${breakdown.monthly.electricity} kg CO2e`,
    `Food Habits: ${dietLabel} (Daily Estimate: ${factorsApplied.foodDailyFactor} kg CO2e/day)`,
    `   -> Daily: ${breakdown.daily.food} kg  |  Weekly: ${breakdown.weekly.food} kg  |  Monthly: ${breakdown.monthly.food} kg CO2e`,
  ];

  rows.forEach((line) => {
    doc.text(line, 44, y);
    y += 17;
  });

  y += 12;
  doc.setTextColor(27, 67, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`3. Personalized Recommendations (Focus: ${highestCategory.label})`, 40, y);

  y += 18;
  doc.setTextColor(55, 65, 81);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const tips = ECO_TIPS[highestCategory.key] || ECO_TIPS.travel;
  tips.forEach((tip, index) => {
    const wrapped = doc.splitTextToSize(
      `${index + 1}. ${tip.title} (${tip.potentialSavings}): ${tip.description}`,
      pageWidth - 88
    );
    doc.text(wrapped, 44, y);
    y += wrapped.length * 14 + 6;
  });

  y += 10;
  doc.setTextColor(27, 67, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('4. Methodology & Assumptions', 40, y);

  y += 16;
  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  METHODOLOGY_ASSUMPTIONS.forEach((assumption) => {
    const wrapped = doc.splitTextToSize(`• ${assumption}`, pageWidth - 88);
    doc.text(wrapped, 44, y);
    y += wrapped.length * 12 + 3;
  });

  const safeName = (profile?.name || 'user').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`ecotrack-report-${safeName}.pdf`);
}

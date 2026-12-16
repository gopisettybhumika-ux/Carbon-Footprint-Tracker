export const ECO_TIPS = {
  travel: [
    {
      id: 'public-transit',
      title: 'Switch to Public Transportation',
      description:
        'Replacing solo car commutes with bus or metro rail can cut per-kilometer travel emissions by 50% to 78%.',
      potentialSavings: 'Up to 60–110 kg CO₂e / month',
      tag: 'Public Transit',
    },
    {
      id: 'cycle-walk',
      title: 'Cycle or Walk for Short Trips',
      description:
        'Trips under 5 km are ideal for cycling or walking—zero tailpipe emissions, lower fuel costs, and better health.',
      potentialSavings: '15–45 kg CO₂e / month',
      tag: 'Active Mobility',
    },
    {
      id: 'carpool-eco-drive',
      title: 'Carpool & Maintain Tire Pressure',
      description:
        'Sharing rides twice a week halves your commute footprint per passenger, while proper tire pressure improves fuel economy by ~3%.',
      potentialSavings: '20–50 kg CO₂e / month',
      tag: 'Smart Commute',
    },
  ],
  electricity: [
    {
      id: 'led-unplug',
      title: 'Eliminate Phantom Loads & Switch to LEDs',
      description:
        'Unplug idle chargers/electronics via smart power strips and use LED bulbs, which consume up to 75% less energy than incandescent bulbs.',
      potentialSavings: '15–35 kg CO₂e / month',
      tag: 'Energy Efficiency',
    },
    {
      id: 'thermostat-ac',
      title: 'Optimize Cooling & Heating Habits',
      description:
        'Adjusting AC/thermostat by just 1–2°C and cleaning air filters regularly significantly trims peak electricity consumption.',
      potentialSavings: '25–60 kg CO₂e / month',
      tag: 'Climate Control',
    },
    {
      id: 'appliances-daylight',
      title: 'Run Heavy Appliances in Full Loads',
      description:
        'Run washing machines and dishwashers on cold/eco cycles with full loads, and air-dry clothes instead of electric tumble drying.',
      potentialSavings: '12–28 kg CO₂e / month',
      tag: 'Smart Appliances',
    },
  ],
  food: [
    {
      id: 'reduce-food-waste',
      title: 'Plan Meals & Reduce Food Waste',
      description:
        'Roughly one-third of food produced globally is wasted. Meal planning, proper storage, and composting drastically lower food-related methane.',
      potentialSavings: '15–30 kg CO₂e / month',
      tag: 'Zero Waste',
    },
    {
      id: 'plant-forward',
      title: 'Adopt Meatless Mondays (Plant-Forward Days)',
      description:
        'Swapping red meat for beans, lentils, or seasonal plant proteins 2–3 days a week is one of the fastest ways to shrink dietary emissions.',
      potentialSavings: '30–65 kg CO₂e / month',
      tag: 'Low-Carbon Diet',
    },
    {
      id: 'local-seasonal',
      title: 'Choose Local & Seasonal Produce',
      description:
        'Buying seasonal produce grown nearby reduces refrigerated storage and long-haul air/road freight emissions.',
      potentialSavings: '8–18 kg CO₂e / month',
      tag: 'Local Sourcing',
    },
  ],
};

export const CLIMATE_FACTS = [
  {
    stat: '~4.7 tonnes',
    label: 'Global average CO₂ footprint per person / year',
    detail: 'Equivalent to ~390 kg CO₂ per month across transport, home energy, food, and goods.',
  },
  {
    stat: '~2.0–2.3 tonnes',
    label: 'Estimated annual per-person budget for 1.5°C alignment',
    detail: 'Reaching ~170–190 kg CO₂/month helps align personal lifestyles with global climate goals.',
  },
  {
    stat: '~24%',
    label: 'Global energy-related CO₂ from transport',
    detail: 'Passenger road vehicles account for the largest share, making mode shifts highly impactful.',
  },
  {
    stat: '~26–30%',
    label: 'Global greenhouse gases linked to food systems',
    detail: 'Dietary choices and preventing household food waste offer immediate everyday reductions.',
  },
];

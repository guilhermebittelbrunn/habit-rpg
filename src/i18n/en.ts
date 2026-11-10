import type { Dictionary } from "./pt-BR";

const en: Dictionary = {
  common: {
    appName: "Habit RPG",
    loading: "Loading…",
    retry: "Try again",
    back: "Back",
  },
  tabs: {
    today: "Today",
    insight: "Insight",
    profile: "Profile",
  },
  today: {
    title: "Today",
    empty: "Your quests for the day show up here after the questionnaire.",
  },
  insight: {
    title: "Insight",
    empty: "Your pillars and attributes show up here once the program starts.",
  },
  profile: {
    title: "Profile",
    empty: "Your level and formed habits show up here.",
    openSettings: "Settings",
  },
  settings: {
    title: "Settings",
    language: {
      label: "Language",
      hint: "Changes every text in the app.",
      options: {
        ptBR: "Português (Brasil)",
        en: "English",
      },
      a11ySelect: "Change language to {{language}}",
    },
  },
  onboarding: {
    A1: {
      title: "How is your life right now?",
      options: {
        satisfied: "Satisfied",
        improving: "Good, but I want to improve",
        neutral: "Neither good nor bad",
        sad: "Sad",
        rock_bottom: "At rock bottom",
      },
    },
    A2: {
      title: "Which areas need attention?",
      hint: "Up to 3, in order",
      options: {
        health: "Health and fitness",
        mental: "Mental health",
        discipline: "Discipline and habits",
        career: "Career and productivity",
        study: "Study",
        relationships: "Relationships",
        purpose: "Purpose",
        crisis: "Crisis and rebuilding",
      },
    },
    B1: {
      title: "Health goal",
      options: {
        lose_weight: "Lose weight",
        gain_strength: "Build strength",
        conditioning: "Conditioning",
        energy_sleep: "Energy and sleep",
        appearance: "Appearance",
      },
    },
    B2: {
      title: "Current fitness level",
      options: {
        beginner: "Beginner",
        inconsistent: "Inconsistent",
        sometimes: "Sometimes",
        active: "Already active",
      },
    },
    B3: {
      title: "Biggest obstacle",
      options: {
        no_time: "No time",
        no_motivation: "No motivation",
        dont_know_how: "I don't know how to start",
        give_up_fast: "I give up fast",
        injury: "Injury",
      },
    },
    B4: {
      title: "Physical limitations",
      options: {
        knee: "Knee",
        ankle: "Ankle",
        hip: "Hip",
        back: "Back",
        shoulder: "Shoulder",
        joints: "Joints",
        heart_breathing: "Heart or breathing",
        none: "None",
      },
    },
    B5: {
      title: "Equipment",
      options: {
        gym: "Gym",
        bike: "Bike",
        pool: "Pool",
        none: "None",
      },
    },
    C1: {
      title: "What affects your mind the most?",
      options: {
        anxiety: "Anxiety",
        stress: "Stress",
        sadness: "Sadness",
        loneliness: "Loneliness",
        anger: "Anger",
      },
    },
    C2: {
      title: "How do you cope today?",
      options: {
        nothing: "Nothing",
        phone: "Phone",
        exercise: "Exercise",
        talking: "Talking to someone",
        substances: "Substances",
      },
    },
    D1: {
      title: "Main bad habit",
      options: {
        social_media: "Social media",
        porn: "Porn",
        smoking: "Smoking",
        gaming: "Gaming",
        junk_food: "Junk food",
        alcohol: "Alcohol",
        procrastination: "Procrastination",
      },
    },
    D2: {
      title: "What makes you relapse?",
      options: {
        stress: "Stress",
        boredom: "Boredom",
        alone: "Being alone",
        late_night: "Late at night",
        social_pressure: "Social pressure",
      },
    },
    V1: {
      title: "Any addictions?",
      options: {
        social_media: "Social media",
        porn: "Porn",
        smoking: "Smoking",
        gaming: "Gaming",
        junk_food: "Junk food",
        alcohol: "Alcohol",
        procrastination: "Procrastination",
        none: "None",
      },
    },
    E1: {
      title: "What phase are you in?",
      options: {
        surviving: "Surviving",
        stabilizing: "Stabilizing",
        ready_to_rebuild: "Ready to rebuild",
        looking_ahead: "Looking ahead",
      },
    },
    E2: {
      title: "What do you need most?",
      options: {
        structure: "Structure",
        process_emotions: "Processing emotions",
        basic_health: "Basic health",
        purpose: "Purpose",
        support: "Support",
      },
    },
    F1: {
      title: "What do you want to improve at work or school?",
      options: {
        concentration: "Concentration",
        organization: "Organization",
        read_more: "Read more",
        learn_new: "Learn something new",
      },
    },
    G1: {
      title: "What do you want from your relationships?",
      options: {
        family_friends: "Talk more with family and friends",
        meet_people: "Meet people",
        partner: "A romantic relationship",
      },
    },
    H1: {
      title: "What gives meaning to your days?",
      options: {
        faith: "Faith or spirituality",
        helping_others: "Helping others",
        building: "Building something",
        family: "Family",
        still_discovering: "Still figuring it out",
      },
    },
    S1: {
      title: "How is your sleep?",
      options: {
        good: "Good",
        ok: "OK",
        poor: "Poor",
        irregular: "Irregular",
      },
    },
    S2: {
      title: "Do you want help with sleep?",
      options: {
        wake_earlier: "Wake up earlier",
        sleep_more: "Sleep more hours",
        no: "No",
      },
    },
    S3: {
      title: "What time do you want to wake up?",
      options: {
        between_5_6: "5–6 am",
        between_6_7: "6–7 am",
        between_7_8: "7–8 am",
        after_8: "8 am or later",
      },
    },
    S4: {
      title: "How do you eat?",
      options: {
        healthy: "Healthy",
        inconsistent: "Inconsistent",
        convenience: "Whatever is convenient",
        not_thinking: "I don't think about it",
      },
    },
    S5: {
      title: "How predictable are your days?",
      options: {
        very: "Very",
        mostly: "Mostly",
        weekly_changes: "Changes every week",
        shifts: "Shift work",
        chaotic: "Chaotic",
      },
    },
    S6: {
      title: "Which sentence describes you?",
      options: {
        stuck_on_basics: "I get stuck on the basics",
        need_structure: "I need structure",
        disciplined: "I'm already disciplined",
        high_performance: "I want high performance",
      },
    },
    S7: {
      title: "Confidence that you'll keep the routine for 7 days",
    },
    S8: {
      title: "How do you like to be challenged?",
      options: {
        light: "Light",
        gradual: "Gradual",
        hard: "Hard",
        max: "All out",
      },
    },
    S9: {
      title: "How many minutes a day do you have for habits?",
      options: {
        min_15: "15 min",
        min_30: "30 min",
        min_45: "45 min",
        min_60_plus: "60 min or more",
      },
    },
    S10: {
      title: "When do you prefer to do your quests?",
      options: {
        morning: "Morning",
        afternoon: "Afternoon",
        evening: "Evening",
        any: "Any time",
      },
    },
    S11: {
      title: "Which of these moments happen every day, at about the same time?",
      options: {
        wake_up: "Waking up",
        breakfast: "Breakfast",
        arrive_work: "Getting to work",
        lunch: "Lunch",
        arrive_home: "Getting home",
        dinner: "Dinner",
        brush_teeth_night: "Brushing teeth at night",
        bedtime: "Going to bed",
      },
    },
  },
  pillars: {
    body: "Body",
    mind: "Mind",
    rest: "Rest",
    fuel: "Fuel",
    drive: "Drive",
    connection: "Connection",
    purpose: "Purpose",
  },
  attributes: {
    CON: "Confidence",
    FOC: "Focus",
    DIS: "Discipline",
    STR: "Strength",
    WIS: "Wisdom",
  },
  resetTypes: {
    rebuilder: "Rebuilder",
    starter: "Starter",
    fighter: "Fighter",
    striver: "Striver",
    disciplined: "Disciplined",
    optimizer: "Optimizer",
    seeker: "Seeker",
    challenger: "Challenger",
  },
  quests: {
    water: { name: "Drink water", minimal: "One glass of water" },
    social_media: { name: "Social media limit", minimal: "Stay within today's limit" },
    wake_on_time: { name: "Wake up on time", minimal: "Get up when the alarm goes off" },
    in_bed_on_time: { name: "In bed on time", minimal: "Lie down on time, even if you're not sleepy" },
    phone_out_of_bedroom: {
      name: "Phone out of the bedroom",
      minimal: "Leave the charger outside the bedroom",
    },
    morning_sunlight: { name: "Morning sunlight", minimal: "2 minutes by the window or outside" },
    steps: { name: "Walk", minimal: "A 2-minute stroll" },
    push_ups: { name: "Push-ups", minimal: "1 push-up" },
    sit_ups: { name: "Sit-ups", minimal: "1 sit-up" },
    strength_training: {
      name: "Strength training (gym)",
      minimal: "Put on your workout clothes and do 2 minutes",
    },
    walk_run: { name: "Walk or run", minimal: "Walk 200 meters" },
    cycling: { name: "Cycling", minimal: "Ride for 2 minutes" },
    stretching: { name: "Stretching or mobility", minimal: "Stretch for 2 minutes" },
    balanced_meal: { name: "Meal with protein and vegetables", minimal: "Put one vegetable on your plate" },
    meditate: { name: "Meditate", minimal: "1 minute of meditation" },
    journal: { name: "Journal", minimal: "Write 1 line" },
    breathing: { name: "Guided breathing", minimal: "1 minute of breathing" },
    gratitude: { name: "3 things you're grateful for", minimal: "Write down 1 thing you're grateful for" },
    reading: { name: "Read", minimal: "1 page" },
    focus_block: { name: "Focus block (Pomodoro)", minimal: "Open the task and work for 2 minutes" },
    plan_day: { name: "Plan the day (3 priorities)", minimal: "Write down only your top priority" },
    reach_out: { name: "Talk to someone close", minimal: "Send a message" },
    no_porn: { name: "No porn", minimal: "Do the substitute when the urge comes" },
    no_alcohol: { name: "No alcohol", minimal: "Do the substitute when the urge comes" },
    no_smoking: { name: "No smoking", minimal: "Do the substitute when the urge comes" },
    gaming_limit: { name: "Gaming limit", minimal: "Stay within today's limit" },
    environment: {
      name: "Set up your environment",
      description: "No alcohol at home, apps off the home screen, cigarettes out of reach",
      minimal: "Change just one thing around you",
    },
    prepare_tomorrow: {
      name: "Prepare for tomorrow",
      description: "Clothes, bag, first task",
      minimal: "Lay out just your clothes",
    },
    study: {
      name: "Study or practice something new",
      description: "A language, a course, an instrument",
      minimal: "2 minutes of practice",
    },
    post_meal_walk: { name: "Walk after a meal", minimal: "A 2-minute walk" },
    values_review: {
      name: "Values and goals review",
      description: "What matters this week",
      minimal: "Write in 1 sentence what matters this week",
    },
    kindness: { name: "Help someone or do something kind", minimal: "One small gesture" },
  },
  substitutes: {
    read_10_min: "Read for 10 minutes",
    walk_5_min: "Walk for 5 minutes",
    guided_breathing: "Guided breathing",
    message_someone: "Text someone close",
    rehearsed_refusal: "Say no with a line you rehearsed",
  },
  errors: {
    DB_OPEN_FAILED: "Couldn't open the app data.",
    DB_MIGRATION_FAILED: "Couldn't update the app data.",
    DB_WRITE_FAILED: "Couldn't save. Try again.",
    INVALID_ANSWERS: "Some answers are missing or invalid. Review the questionnaire.",
    INVALID_PLAN_INPUT: "We couldn't build the plan from this data. Review your answers and try again.",
    UNKNOWN: "Something went wrong.",
  },
};

export default en;

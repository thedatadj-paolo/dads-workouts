/* ============================================================
   THIS IS THE ONLY FILE YOU NEED TO EDIT.

   Each movement (like "Row") has sets, reps and rest,
   then a list of options Dad can pick from. The first option
   is the one he sees first.

     {
       name: "Row",
       sets: 2, reps: "10",        <- or use  time: "20 seconds"
       weight: "Light",            <- optional
       rest: "1 minute",           <- optional
       options: [
         {
           label: "Cable",         <- short name on the button
           name: "Seated Cable Row",
           demo: "seated-row",     <- which animation (list below)
           steps: ["Do this", "Then this"],
           tip: "Watch out for this",   <- optional
           level: "Harder",             <- optional yellow label
           weight: "15 kg",             <- optional, beats the one above
           setup: "Seat on 4",          <- optional, machine settings
           image: "images/row.gif",     <- optional, replaces animation
           video: "https://...",        <- optional "Watch video" button
         },
       ],
     },

   An option can also have its own sets, reps, time or rest.

   Animations you can use:
     PUSH   chest-press  db-bench-press  wall-push-up
            shoulder-press  machine-shoulder-press  one-arm-press
            lateral-raise  cable-lateral-raise  machine-lateral-raise
     PULL   lat-pulldown  straight-arm-pulldown
            seated-row  db-row  barbell-row
     ARMS   bicep-curl  triceps-pushdown
     LEGS   leg-press  bench-squat  goblet-squat  split-squat
            romanian-deadlift  kettlebell-deadlift  barbell-deadlift
            glute-bridge  cable-kickback  cable-pull-through  step-up
            leg-extension  leg-curl
            calf-raise  seated-calf-raise  leg-press-calf-raise
     OTHER  treadmill  bike  cross-trainer
            march  one-leg-stand  heel-to-toe
            arm-circles  chest-opener
            hamstring-stretch  standing-hamstring-stretch  calf-stretch

   Keep the quotes, and the comma at the end of each line.
   ============================================================ */

const SITE_TITLE = "Dad's Workouts";

/* How many workouts to aim for each week (Monday to Sunday). */
const WEEKLY_GOAL = 3;

/* When you change the workouts, change the name and write Dad a message.
   He sees the message once, at the top of the app, until he taps "Got it".
   Leave the message as "" to show nothing. For example:
     name: "February plan",
     message: "I added a third set to the leg press. Take it slow.",      */
const PLAN = {
  name: "January plan",
  message: "",
};

const WORKOUTS = {

  /* ---------------------------- UPPER ---------------------------- */
  upper: {
    title: "Upper Body",
    about: "Chest, back and shoulders",
    note: "Do all 5 movements. Pick one option for each.",
    exercises: [
      {
        name: "Chest Press",
        sets: 2, reps: "10", weight: "Light", rest: "1 minute",
        options: [
          {
            label: "Machine", name: "Chest Press Machine", demo: "chest-press",
            steps: [
              "Sit with your back flat on the pad. Handles level with your chest.",
              "Breathe out and push the handles forward.",
              "Come back slowly.",
            ],
            tip: "Stop just before your elbows lock.",
          },
          {
            label: "Dumbbell", name: "Dumbbell Bench Press", demo: "db-bench-press",
            steps: [
              "Lie on a flat bench with your feet on the floor.",
              "Start with the dumbbells beside your chest, elbows tucked in.",
              "Push up, then lower slowly.",
            ],
            tip: "Ask someone to pass you the dumbbells.",
          },
          {
            label: "Wall", name: "Wall Push-Up", demo: "wall-push-up", weight: "None",
            steps: [
              "Stand at arm's length from a wall, hands at chest height.",
              "Keep your body straight and lean in.",
              "Push yourself away from the wall.",
            ],
            tip: "Stand closer to the wall to make it easier.",
          },
        ],
      },
      {
        name: "Lat Pulldown",
        sets: 2, reps: "10", weight: "Light", rest: "1 minute",
        options: [
          {
            label: "Wide bar", name: "Lat Pulldown Machine", demo: "lat-pulldown",
            steps: [
              "Sit with your thighs under the pad. Hold the bar just wider than your shoulders.",
              "Pull the bar down to the top of your chest.",
              "Let it rise slowly.",
            ],
            tip: "Always pull in front of you, never behind your neck.",
          },
          {
            label: "Close grip", name: "Close Grip Pulldown", demo: "lat-pulldown",
            steps: [
              "Use the narrow handle, with your palms facing each other.",
              "Pull down to the top of your chest, elbows close to your sides.",
              "Let it rise slowly.",
            ],
            tip: "Try this one if the wide bar bothers your shoulders.",
          },
        ],
      },
      {
        name: "Row",
        sets: 2, reps: "10", weight: "Light", rest: "1 minute",
        options: [
          {
            label: "Cable", name: "Seated Cable Row", demo: "seated-row",
            steps: [
              "Feet on the plate, knees slightly bent. Reach forward for the handle.",
              "Sit up tall first, keeping your arms straight.",
              "Once you are upright, pull the handle to your stomach.",
              "Straighten your arms, then lean forward slowly.",
            ],
            tip: "Back first, then arms. Keep your back straight the whole time.",
          },
          {
            label: "Dumbbell", name: "One Arm Dumbbell Row", demo: "db-row", reps: "10 each arm",
            steps: [
              "Rest one hand on a bench and keep your back flat.",
              "Pull the dumbbell up towards your hip.",
              "Lower slowly. Finish one arm, then swap.",
            ],
            tip: "Keep your weight on the hand that is on the bench.",
          },
          {
            label: "Barbell", name: "Barbell Row", demo: "barbell-row", reps: "8", level: "Harder on the lower back",
            steps: [
              "Bend your knees a little and lean forward from your hips, back flat.",
              "Pull the bar to your stomach.",
              "Lower it slowly.",
            ],
            tip: "Choose the cable or dumbbell row if your back is sore.",
          },
        ],
      },
      {
        name: "Shoulder Press",
        sets: 2, reps: "10", weight: "Light", rest: "1 minute",
        options: [
          {
            label: "Dumbbell", name: "Dumbbell Shoulder Press", demo: "shoulder-press",
            steps: [
              "Sit with your back on the pad, dumbbells at shoulder height.",
              "Breathe out and press up.",
              "Lower slowly to your shoulders.",
            ],
            tip: "Don't arch your back. Only go as high as feels comfortable.",
          },
          {
            label: "Machine", name: "Shoulder Press Machine", demo: "machine-shoulder-press",
            steps: [
              "Set the seat so the handles are at shoulder height.",
              "Press the handles up.",
              "Lower slowly.",
            ],
            tip: "Keep your back on the pad.",
          },
        ],
      },
      {
        name: "Lateral Raise",
        sets: 2, reps: "10", weight: "Very light", rest: "1 minute",
        options: [
          {
            label: "Dumbbell", name: "Dumbbell Lateral Raise", demo: "lateral-raise",
            steps: [
              "Stand tall with a light dumbbell in each hand.",
              "Keep your elbows slightly bent and lift out to the sides.",
              "Stop at shoulder height with your palms facing down, then lower slowly.",
            ],
            tip: "Don't swing. Go lighter if you need to.",
          },
          {
            label: "Cable", name: "One Arm Cable Raise", demo: "cable-lateral-raise", reps: "10 each arm",
            steps: [
              "Stand side-on to a low cable. Hold it with your far hand.",
              "Lift your arm out to the side, up to shoulder height.",
              "Lower slowly. Finish one arm, then swap.",
            ],
            tip: "Start with the lightest weight.",
          },
        ],
      },
    ],
  },

  /* ---------------------------- LOWER ---------------------------- */
  lower: {
    title: "Lower Body",
    about: "Legs, glutes and calves",
    note: "Do all 4 movements. Pick one option for each.",
    exercises: [
      {
        name: "Squat",
        sets: 2, reps: "10", weight: "Light", rest: "1 minute",
        options: [
          {
            label: "Leg press", name: "Leg Press Machine", demo: "leg-press",
            steps: [
              "Sit back with your feet shoulder-width apart on the plate.",
              "Breathe out and push the plate away.",
              "Bend your knees slowly to come back.",
            ],
            tip: "Don't lock your knees at the end.",
          },
          {
            label: "Bench", name: "Bench Squat", demo: "bench-squat", weight: "None",
            steps: [
              "Stand in front of a workout bench, feet shoulder-width apart.",
              "Sit back slowly until you touch the bench.",
              "Push through your heels to stand up.",
            ],
            tip: "Touch the bench lightly. Don't drop on to it.",
          },
          {
            label: "Dumbbell", name: "Goblet Squat", demo: "goblet-squat",
            steps: [
              "Hold one dumbbell against your chest, with a bench behind you.",
              "Sit back slowly until you touch the bench.",
              "Push through your heels to stand up.",
            ],
            tip: "Keep the dumbbell close to your chest.",
          },
        ],
      },
      {
        name: "Deadlift",
        sets: 2, reps: "8", weight: "Light", rest: "90 seconds",
        options: [
          {
            label: "Dumbbell", name: "Dumbbell Romanian Deadlift", demo: "romanian-deadlift",
            steps: [
              "Stand tall with the dumbbells in front of your thighs.",
              "Push your hips back and slide the weights down to your knees.",
              "Squeeze your glutes and stand tall.",
            ],
            tip: "Keep your back flat. Bend from your hips, not your back.",
          },
          {
            label: "Kettlebell", name: "Kettlebell Deadlift", demo: "kettlebell-deadlift",
            steps: [
              "Stand with the kettlebell between your feet.",
              "Push your hips back, bend your knees and hold the handle. Back flat.",
              "Push through your feet and stand tall, then lower slowly.",
            ],
            tip: "Put the kettlebell on a low step if the floor is too far.",
          },
          {
            label: "Barbell", name: "Barbell Deadlift", demo: "barbell-deadlift", level: "Harder on the lower back",
            steps: [
              "Stand with the bar over the middle of your feet.",
              "Push your hips back, bend your knees and hold the bar. Back flat.",
              "Push through your feet and stand tall, then lower slowly.",
            ],
            tip: "Keep the bar close to your legs all the way.",
          },
        ],
      },
      {
        name: "Glutes",
        sets: 2, reps: "10", rest: "1 minute",
        options: [
          {
            label: "Bridge", name: "Glute Bridge", demo: "glute-bridge",
            steps: [
              "Lie on a mat with your knees bent and feet flat.",
              "Squeeze your glutes and lift your hips.",
              "Pause, then lower slowly.",
            ],
            tip: "Pick another option if you don't want to get down on the floor.",
          },
          {
            label: "Cable", name: "Cable Kickback", demo: "cable-kickback", reps: "10 each leg", weight: "Very light",
            steps: [
              "Clip the strap around your ankle and hold the machine.",
              "Squeeze your glutes and move your leg back.",
              "Bring it in slowly. Finish one leg, then swap.",
            ],
            tip: "Small movement. Don't arch your back.",
          },
          {
            label: "Step up", name: "Step Up", demo: "step-up", reps: "8 each leg",
            steps: [
              "Stand in front of a low step, next to a rail or wall.",
              "Put your whole foot on the step and stand up.",
              "Step down slowly. Finish one leg, then swap.",
            ],
            tip: "Start with the lowest step and hold on.",
          },
        ],
      },
      {
        name: "Calf Raise",
        sets: 2, reps: "12", rest: "1 minute",
        options: [
          {
            label: "Standing", name: "Standing Calf Raise", demo: "calf-raise",
            steps: [
              "Stand tall and hold on to a rail.",
              "Rise up on to your toes and pause.",
              "Lower your heels slowly.",
            ],
          },
          {
            label: "Seated", name: "Seated Calf Raise", demo: "seated-calf-raise", weight: "Light",
            steps: [
              "Sit with the pad resting just above your knees.",
              "Lift your heels as high as you can and pause.",
              "Lower slowly.",
            ],
          },
          {
            label: "Leg press", name: "Leg Press Calf Raise", demo: "leg-press-calf-raise", weight: "Light",
            steps: [
              "Sit in the leg press with the balls of your feet on the plate.",
              "Keep your knees slightly bent and push with your toes.",
              "Come back slowly.",
            ],
            tip: "Leave the safety stops on.",
          },
        ],
      },
    ],
  },

  /* --------------------------- FREESTYLE --------------------------- */
  freestyle: {
    title: "Freestyle",
    about: "Your choice today",
    demo: "chest-opener",
    note: "Just get to the gym and do anything you feel like. No sets, no plan.",
    ideas: [
      "Stretching",
      "Yoga or a class",
      "A walk on the treadmill",
      "An easy bike ride",
      "A swim",
      "Your favourite exercises",
    ],
  },
};

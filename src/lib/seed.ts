import type { AppState } from "@/lib/types";

const now = new Date();
const isoDaysAgo = (days: number, hour = 8) => {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const isoDaysAhead = (days: number, hour = 14) => {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
};

export const demoState: AppState = {
  familyId: "family-harbor",
  familyName: "The Harbor family",
  currentUser: "Jamie",
  selectedChildId: "child-milo",
  children: [
    {
      id: "child-milo",
      preferredName: "Milo",
      birthdate: "2021-03-18",
      age: 5,
      pronouns: "he/him",
      avatarColor: "#d9eee9",
      priorities: ["Transitions", "Communication", "Sleep"],
      profile: {
        strengths: ["Remembers routes and landmarks", "Kind with animals", "Notices small details"],
        interests: ["Trains", "Water play", "Picture books"],
        communication: ["Short spoken phrases", "Points or leads an adult", "Uses picture choices when tired"],
        sensoryPreferences: ["Firm pressure", "Quiet corners", "Soft cotton clothing", "Headphones in crowded places"],
        stressSignals: ["Covers ears", "Repeats 'home now'", "Moves away from the group"],
        helpfulStrategies: ["Five-minute countdown", "Show a first–then card", "Offer two clear choices"],
        thingsToAvoid: ["Rapid questions", "Unexpected touch", "Removing a comfort item without warning"],
        dailyLivingNeeds: ["Visual steps for dressing", "Extra time for toothbrushing"],
        foodAndAllergies: "Prefers separated foods. No known allergies in this demo profile.",
        safetyInformation: "May move quickly toward doors when overwhelmed. Keep an adult between Milo and exits in busy places.",
        emergencyContacts: ["Jamie · (555) 010-2048", "Alex · (555) 010-7731"],
        shareSections: ["strengths", "interests", "communication", "sensory", "strategies", "safety"],
      },
    },
  ],
  logs: [
    { id: "log-1", childId: "child-milo", category: "Sleep", value: "9 hr 20 min", note: "Slept through the night", occurredAt: isoDaysAgo(0, 7), caregiver: "Jamie", shared: true },
    { id: "log-2", childId: "child-milo", category: "New skill or win", value: "Asked for a break", note: "Used the break card before getting overwhelmed at the library.", occurredAt: isoDaysAgo(0, 10), caregiver: "Alex", shared: true },
    { id: "log-3", childId: "child-milo", category: "Transition", value: "Easier", note: "Five-minute countdown helped before leaving the park.", occurredAt: isoDaysAgo(1, 17), caregiver: "Jamie", shared: true },
    { id: "log-4", childId: "child-milo", category: "Sensory load", value: "High", note: "Crowded grocery store. Headphones helped.", occurredAt: isoDaysAgo(2, 16), caregiver: "Alex", shared: true },
    { id: "log-5", childId: "child-milo", category: "Transition", value: "Easier", note: "Countdown and first–then card before school.", occurredAt: isoDaysAgo(3, 8), caregiver: "Jamie", shared: true },
    { id: "log-6", childId: "child-milo", category: "Sleep", value: "7 hr 05 min", note: "Woke early", occurredAt: isoDaysAgo(4, 6), caregiver: "Jamie", shared: true },
    { id: "log-7", childId: "child-milo", category: "Transition", value: "Harder", note: "Quick change of plan after a shorter night.", occurredAt: isoDaysAgo(4, 8), caregiver: "Jamie", shared: true },
    { id: "log-8", childId: "child-milo", category: "Sensory load", value: "High", note: "Birthday party. Headphones helped during singing.", occurredAt: isoDaysAgo(5, 15), caregiver: "Alex", shared: true },
  ],
  events: [
    { id: "event-1", childId: "child-milo", before: "The class moved from free play to cleanup without the usual song.", need: "More warning and a clear ending", happened: "Milo covered his ears, sat under the table, and said 'not yet.'", strategies: ["Reduced language", "Visual first–then"], helped: "His teacher showed two more turns, then the first–then card.", recoveryMinutes: 9, occurredAt: isoDaysAgo(3, 11), caregiver: "Taylor" },
  ],
  routines: [
    {
      id: "routine-morning", childId: "child-milo", title: "Morning ready", timeLabel: "7:15 AM", preferredNext: "Choose the car music", assignedTo: "Jamie", childFacing: true,
      steps: [
        { id: "morning-1", title: "Get dressed", icon: "shirt", instruction: "Offer the blue or green shirt.", completed: true },
        { id: "morning-2", title: "Eat breakfast", icon: "utensils", completed: true },
        { id: "morning-3", title: "Brush teeth", icon: "sparkles", timerMinutes: 2, alternate: "Use the silicone brush for 30 seconds.", completed: false },
        { id: "morning-4", title: "Shoes and backpack", icon: "backpack", completed: false },
      ],
    },
    {
      id: "routine-bedtime", childId: "child-milo", title: "Gentle bedtime", timeLabel: "7:30 PM", preferredNext: "Two train stories", assignedTo: "Alex", childFacing: true,
      steps: [
        { id: "bed-1", title: "Pajamas", icon: "moon", completed: false },
        { id: "bed-2", title: "Bathroom", icon: "bath", completed: false },
        { id: "bed-3", title: "Choose two books", icon: "book", completed: false },
        { id: "bed-4", title: "Lights low", icon: "lamp", completed: false },
      ],
    },
  ],
  goals: [
    {
      id: "goal-break", childId: "child-milo", title: "Request a break", nextStep: "Point to or say 'break' before leaving the activity", whyItMatters: "Helps Milo communicate a need for space in a way every caregiver can recognize.", status: "active",
      updates: [
        { id: "gu-1", level: "Some support", strategy: "Break card within reach", note: "Used it at the library.", createdAt: isoDaysAgo(0, 10) },
        { id: "gu-2", level: "Independent", strategy: "Adult paused and waited", note: "Said 'break please' during music.", createdAt: isoDaysAgo(2, 13) },
      ],
    },
    {
      id: "goal-teeth", childId: "child-milo", title: "Join the toothbrushing routine", nextStep: "Brush one section for 30 seconds", whyItMatters: "Builds comfort with a daily care routine at Milo's pace.", status: "active",
      updates: [{ id: "gu-3", level: "Full support", strategy: "Mirror and visual timer", createdAt: isoDaysAgo(1, 19) }],
    },
  ],
  supportPlans: [
    {
      childId: "child-milo",
      earlySigns: ["Covers ears", "Repeats 'home now'", "Moves to the edge of the room"],
      communicationPreferences: ["Use short, concrete phrases", "Pause for at least ten seconds", "Offer picture choices"],
      helpfulPhrases: ["You are safe. I am here.", "Break or stay?", "First quiet, then we decide."],
      avoid: ["Rapid questions", "Unexpected touch", "Saying 'use your words'"],
      sensoryTools: ["Blue headphones", "Weighted lap pad", "Cold water bottle"],
      safeSpace: "A quiet corner with low light and a clear path to the adult.",
      regulationActivities: ["Firm pillow squeeze if Milo asks", "Slow rocking", "Watch a train video with sound low"],
      emergencyContacts: ["Jamie · (555) 010-2048", "Alex · (555) 010-7731"],
      safetyInstructions: ["Keep exits within sight", "Do not chase unless immediate danger is present", "Use the phrase 'stop and train hands'"],
      updatedAt: isoDaysAgo(2, 12),
    },
  ],
  team: [
    { id: "member-jamie", name: "Jamie Harbor", initials: "JH", email: "jamie@example.test", role: "Family Owner", status: "active", lastSeen: "Now", permissions: { profile: "edit", logs: "edit", plans: "edit", goals: "edit", appointments: "edit", documents: "edit" } },
    { id: "member-alex", name: "Alex Harbor", initials: "AH", email: "alex@example.test", role: "Co-Parent", status: "active", lastSeen: "18 min ago", permissions: { profile: "edit", logs: "edit", plans: "edit", goals: "edit", appointments: "edit", documents: "view" } },
    { id: "member-taylor", name: "Taylor Reed", initials: "TR", email: "teacher@example.test", role: "Teacher", status: "active", lastSeen: "Yesterday", permissions: { profile: "view", logs: "edit", plans: "view", goals: "edit", appointments: "none", documents: "none" } },
  ],
  handoffs: [
    { id: "handoff-1", childId: "child-milo", from: "Alex", to: "Jamie", summary: { Sleep: "9 hours, slept through", Food: "Breakfast and snack went well", Mood: "Playful and talkative", "What helped": "Five-minute countdown" }, positiveMoment: "Milo asked for a break at the library before things felt too loud.", reminder: "Blue headphones are in the front backpack pocket.", createdAt: isoDaysAgo(0, 11), read: true },
  ],
  appointments: [
    { id: "appt-1", childId: "child-milo", title: "Occupational therapy check-in", provider: "Northside Family Center", startsAt: isoDaysAhead(2, 14), location: "Suite 204", questions: ["Which toothbrushing supports should we practice at home?", "How can school use the same break card?"] },
  ],
  documents: [
    { id: "doc-1", childId: "child-milo", name: "School support plan — demo.pdf", category: "School & IEP", size: "184 KB", uploadedAt: isoDaysAgo(12), shared: true },
    { id: "doc-2", childId: "child-milo", name: "OT visit notes — demo.pdf", category: "Therapy", size: "96 KB", uploadedAt: isoDaysAgo(26), shared: false },
    { id: "doc-3", childId: "child-milo", name: "Insurance checklist — demo.pdf", category: "Insurance", size: "72 KB", uploadedAt: isoDaysAgo(40), shared: false },
  ],
  reports: [
    { id: "report-1", childId: "child-milo", type: "Weekly summary", title: "Milo's week · July 6–12", createdAt: isoDaysAgo(1), sections: ["Progress and wins", "Possible patterns", "Strategies that appeared helpful", "Questions for the care team"] },
  ],
  dismissedInsights: [],
};

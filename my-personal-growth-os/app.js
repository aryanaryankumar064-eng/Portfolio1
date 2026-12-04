
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const categories = [
  "Career Development",
  "Discipline & Consistency",
  "Knowledge & Learning",
  "Mental Growth & Confidence",
  "Financial Growth"
];

let currentUser = null;

async function login(email, password) {
  const { data, error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  currentUser = data.user;
  loadDashboard();
}

async function register(email, password) {
  const { data, error } = await db.auth.signUp({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  alert("Registration successful! Check your email.");
}

async function logout() {
  await db.auth.signOut();
  currentUser = null;
  location.reload();
}

async function loadActivities() {
  const { data, error } = await db
    .from("growth_entries")
    .select("*")
    .order("entry_date", { ascending: false });

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

async function addActivity(activity) {
  if (!currentUser) return;

  const { error } = await db
    .from("growth_entries")
    .insert({
      user_id: currentUser.id,
      activity: activity.activity,
      category: activity.category,
      entry_date: activity.date,
      minutes: Number(activity.minutes),
      completed: activity.completed,
      notes: activity.notes || ""
    });

  if (error) {
    alert(error.message);
    return;
  }

  alert("Activity saved successfully!");
  loadDashboard();
}

async function loadDashboard() {
  const activities = await loadActivities();

  const dashboard = document.getElementById("pageContent");

  if (!dashboard) return;

  dashboard.innerHTML = `
    <h2>Welcome to your Growth OS!</h2>

    <div class="grid">
      ${categories.map(category => {
        const records = activities.filter(
          item => item.category === category
        );

        const completed = records.filter(
          item => item.completed
        ).length;

        const progress = records.length
          ? Math.round(completed / records.length * 100)
          : 0;

        return `
          <div class="card">
            <h3>${category}</h3>
            <div class="stat">${progress}%</div>
            <div class="progress">
              <span style="width:${progress}%"></span>
            </div>
            <p class="muted">
              ${completed} completed / ${records.length} activities
            </p>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

db.auth.onAuthStateChange((event, session) => {
  currentUser = session?.user || null;

  if (currentUser) {
    loadDashboard();
  }
});

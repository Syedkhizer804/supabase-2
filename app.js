
const SUPABASE_URL = "https://zqvbcsoeubiqjqypozpz.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpxdmJjc29ldWJpcWpxeXBvenB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5NjY1MjEsImV4cCI6MjA3MTU0MjUyMX0.ALcy2MDW0NbranjN2rGFu_WAIkOFHt9q3r0LpzBxeV4"
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


const authDiv = document.getElementById("auth");
const appDiv = document.getElementById("app");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");

const userEmailSpan = document.getElementById("userEmail");
const newTodoInput = document.getElementById("newTodo");
const addTodoBtn = document.getElementById("addTodoBtn");
const todoList = document.getElementById("todoList");

const avatarImg = document.getElementById("avatar");
const avatarUpload = document.getElementById("avatarUpload");
const uploadBtn = document.getElementById("uploadBtn");

// --- AUTH HANDLERS ---
loginBtn.onclick = async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailInput.value,
    password: passwordInput.value,
  });
  if (error) return alert(error.message);
  loadApp();
};

signupBtn.onclick = async () => {
  const { data, error } = await supabase.auth.signUp({
    email: emailInput.value,
    password: passwordInput.value,
  });
  if (error) return alert(error.message);
  alert("Check your email for confirmation!");
};

logoutBtn.onclick = async () => {
  await supabase.auth.signOut();
  authDiv.classList.remove("hidden");
  appDiv.classList.add("hidden");
};

async function loadTodos(user) {
  const { data, error } = await supabase
    .from("todo-list")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return console.error(error);

  todoList.innerHTML = "";
  data.forEach((todo) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span style="text-decoration:${todo.completed ? "line-through" : "none"}">
        ${todo.title}
      </span>
      <div>
        <button onclick="toggleTodo(${todo.id}, ${!todo.completed})">✔</button>
        <button onclick="deleteTodo(${todo.id})">❌</button>
      </div>
    `;
    todoList.appendChild(li);
  });
}

addTodoBtn.onclick = async () => {
  const user = (await supabase.auth.getUser()).data.user;
  const { data , error } = await supabase.from("todo-list").insert([
    { title: newTodoInput.value, user_id: user.id },
  ]);
  if (error) return alert(error.message);

  newTodoInput.value = "";

  loadTodos(user);
};

async function toggleTodo(id, completed) {
  await supabase.from("todo-list").update({ completed }).eq("id", id);
  const user = (await supabase.auth.getUser()).data.user;
  loadTodos(user);
}

async function deleteTodo(id) {
  await supabase.from("todo-list").delete().eq("id", id);
  const user = (await supabase.auth.getUser()).data.user;
  loadTodos(user);
}

avatarUpload.addEventListener("change", async (e) => {
  
  const file = e.target.files[0];
  console.log(file);
  if (!file) return alert("Please select a file first!");
  
  const user = (await supabase.auth.getUser()).data.user;
  // const filePath = `${user.id}/${file.name}`;
  
  const {imgdata , error } = await supabase.storage
    .from("todo-img")
    .upload(file.name. file);
  if (error) return alert(error.message);
  console.log(imgdata);
})

uploadBtn.onclick = async () => {

    const { data } = supabase.storage.from("todo-img").getPublicUrl(filePath);
    avatarImg.src = data.publicUrl;

  // await supabase.from("todo-list").upsert({ id: user.id, avatar_url: data.publicUrl });
};

async function loadApp() {
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return;
  userEmailSpan.textContent = user.email;
  authDiv.classList.add("hidden");
  appDiv.classList.remove("hidden");

  loadTodos(user);

  const { data } = await supabase.from("todo-list").select("avatar_url").eq("id", user.id).single();
  if (data?.avatar_url) avatarImg.src = data.avatar_url;
}

supabase.auth.onAuthStateChange((event, session) => {
  if (session?.user) loadApp();
});

const API2 = "http://localhost:3000";

// ================= OTP =================
let otpTimer;

function sendSignupOTP() {
  let otp = Math.floor(1000 + Math.random() * 9000);
  localStorage.setItem("signupOTP", otp);
  alert("Your OTP is: " + otp); // simulate SMS

  let otpBox = document.getElementById("signupOtpSection");
  if (otpBox) otpBox.style.display = "block";
}

function sendLoginOTP() {
  let otp = Math.floor(1000 + Math.random() * 9000);
  localStorage.setItem("loginOTP", otp);
  alert("OTP: " + otp);

  let otpSection = document.getElementById("otpSection");
  if (otpSection) otpSection.style.display = "block";

  startTimer();
}

function startTimer() {
  let time = 30;
  clearInterval(otpTimer);

  otpTimer = setInterval(() => {
    let timerEl = document.getElementById("timer");
    if (timerEl) {
      timerEl.innerText =
        time > 0 ? "Resend OTP in " + time + " sec" : "You can resend OTP";
    }
    time--;
    if (time < 0) clearInterval(otpTimer);
  }, 1000);
}

// ================= SIGNUP → BACKEND =================
async function handleSignup() {
  let name = document.getElementById("name")?.value || "";
  let email = document.getElementById("email")?.value || "";
  let password = document.getElementById("password")?.value || "";
  let confirm = document.getElementById("confirmPassword")?.value || "";
  let role = document.getElementById("role")?.value || "customer";

  // Check passwords match
  let errorEl = document.getElementById("error-msg");
  if (password !== confirm) {
    if (errorEl) errorEl.style.display = "block";
    return;
  } else {
    if (errorEl) errorEl.style.display = "none";
  }

  try {
    // ✅ Send to backend instead of localStorage
    const res = await fetch(`${API2}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role })
    });

    const msg = await res.text();
    alert(msg);

    if (msg.includes("✅")) {
      window.location.href = "login.html";
    }

  } catch (err) {
    alert("Cannot connect to server. Is backend running? ❌");
    console.error(err);
  }
}

// ================= LOGIN → BACKEND =================
async function handleLogin() {
  let email = document.getElementById("email")?.value;
  let password = document.getElementById("password")?.value;

  try {
    // ✅ Send to backend instead of localStorage
    const res = await fetch(`${API2}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const user = await res.json();

    if (!user || user.error) {
      alert("Invalid credentials ❌");
      return;
    }

    // ✅ Save session in localStorage
    localStorage.setItem("currentUser", JSON.stringify(user));

    // ✅ Redirect based on role
    if (user.role === "farmer") {
      window.location.href = "farmer.html";
    } else {
      window.location.href = "index.html";
    }

  } catch (err) {
    alert("Cannot connect to server. Is backend running? ❌");
    console.error(err);
  }
}

// ================= SESSION =================
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}
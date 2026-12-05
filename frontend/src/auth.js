const USERS_KEY = "churnview_users";
const SESSION_KEY = "churnview_session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hasRealGoogleClientId() {
  return Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
}

export function validateEmail(email) {
  return EMAIL_REGEX.test(String(email || "").trim());
}

export function getInitials(name, email) {
  const cleanName = String(name || "").trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = String(email || "").trim();
  return cleanEmail ? cleanEmail.slice(0, 2).toUpperCase() : "CV";
}

function readStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveSession(user) {
  const session = {
    id: user.id || `usr_${Date.now()}`,
    name: user.name || user.email.split("@")[0],
    email: user.email,
    initials: getInitials(user.name, user.email),
    provider: user.provider || "manual",
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function clearActiveSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function signUpManual({ fullName, email, password }) {
  const cleanName = String(fullName || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPass = String(password || "");

  if (!cleanName) {
    throw new Error("Please enter your full name.");
  }
  if (!validateEmail(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (cleanPass.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const users = readStoredUsers();
  const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
  if (exists) {
    throw new Error("An account with this email already exists. Please Sign In.");
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password: cleanPass,
    provider: "manual",
    createdAt: new Date().toISOString(),
  };

  writeStoredUsers([...users, newUser]);
  return { ...saveActiveSession(newUser), isFirstTime: true };
}

export function signInManual({ email, password }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPass = String(password || "");

  if (!validateEmail(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (cleanPass.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const users = readStoredUsers();
  const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (!matched) {
    throw new Error("No account found for this email. Switch to Create Account to sign up.");
  }
  if (matched.password !== cleanPass) {
    throw new Error("Incorrect password. Please try again.");
  }

  return saveActiveSession(matched);
}

// Modular Google sign-in handler: works immediately with the demo selector modal
// and can be swapped to real Google Identity Services using VITE_GOOGLE_CLIENT_ID.
export function signInWithGoogle({ name, email }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!validateEmail(cleanEmail)) {
    throw new Error("Please enter a valid Gmail address.");
  }
  const derivedName =
    String(name || "").trim() ||
    cleanEmail
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const users = readStoredUsers();
  const isFirstTime = !users.some((u) => u.email.toLowerCase() === cleanEmail);
  if (isFirstTime) {
    writeStoredUsers([
      ...users,
      {
        id: `google_${cleanEmail}`,
        name: derivedName,
        email: cleanEmail,
        provider: "google",
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  return {
    ...saveActiveSession({
      id: `google_${cleanEmail}`,
      name: derivedName,
      email: cleanEmail,
      provider: "google",
    }),
    isFirstTime,
  };
}

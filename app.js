// =========================================================
// CONFIGURATION (Replace with your Supabase & Gemini keys)
// =========================================================
const CONFIG = {
  SUPABASE_URL: "https://lgsfpaptwdpfezllrzii.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_8EyRQt9sJkpwpAoIqOQNyA_hhxcfu72",
  SUPABASE_TABLE: "whatsapp_enquiries",
  GEMINI_API_KEY: "YOUR_GEMINI_API_KEY",
  GEMINI_MODEL: "gemini-2.5-flash",
  COMPANY_KNOWLEDGE: `
    Company: Natural Mud Bricks.
    Products: Interlock Mud Bricks, Standard Natural Mud Bricks, Hollow Mud Blocks.
    Benefits: Thermal comfort, eco-friendly, low mortar usage, strong and durable.
    Email: admin@naturalbrick.site.je | Hours: Mon - Sat, 9:00 AM - 6:00 PM.
  `
};

// =========================================================
// 1. BILINGUAL LANGUAGE SWITCHER (ENGLISH / KANNADA)
// =========================================================
let currentLang = "en";

const BLOG_POSTS = [
  {
    date: "2026-12-10",
    title_en: "Benefits of Interlock Mud Bricks for Modern Homes",
    excerpt_en: "Interlock mud bricks reduce cement mortar usage, speed up wall construction, and keep rooms naturally cooler.",
    title_kn: "ಆಧುನಿಕ ಮನೆಗಳಿಗೆ ಇಂಟರ್‌ಲಾಕ್ ಮಣ್ಣಿನ ಇಟ್ಟಿಗೆಗಳ ಪ್ರಯೋಜನಗಳು",
    excerpt_kn: "ಇಂಟರ್‌ಲಾಕ್ ಮಣ್ಣಿನ ಇಟ್ಟಿಗೆಗಳು ಸಿಮೆಂಟ್ ಬಳಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತವೆ, ಗೋಡೆ ನಿರ್ಮಾಣವನ್ನು ವೇಗಗೊಳಿಸುತ್ತವೆ ಮತ್ತು ಮನೆಯನ್ನು ತಂಪಾಗಿರಿಸುತ್ತವೆ."
  },
  {
    date: "2026-12-05",
    title_en: "How Natural Mud Bricks Improve Indoor Thermal Comfort",
    excerpt_en: "Compressed earth bricks regulate indoor temperature naturally without high energy consumption.",
    title_kn: "ನೈಸರ್ಗಿಕ ಮಣ್ಣಿನ ಇಟ್ಟಿಗೆಗಳು ಮನೆಯ ತಾಪಮಾನವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುತ್ತವೆ?",
    excerpt_kn: "ನೈಸರ್ಗಿಕ ಮಣ್ಣಿನ ಇಟ್ಟಿಗೆಗಳು ಬೇಸಿಗೆಯಲ್ಲಿ ತಂಪು ಮತ್ತು ಚಳಿಗಾಲದಲ್ಲಿ ಬೆಚ್ಚಗಿನ ವಾತಾವರಣವನ್ನು ನೀಡುತ್ತವೆ."
  }
];

function renderBlogPosts() {
  const container = document.getElementById("bilingual-blog-list");
  if (!container) return;
  container.innerHTML = BLOG_POSTS.map(post => `
    <article class="card">
      <span class="badge">${post.date}</span>
      <h3>${currentLang === "kn" ? post.title_kn : post.title_en}</h3>
      <p>${currentLang === "kn" ? post.excerpt_kn : post.excerpt_en}</p>
    </article>
  `).join("");
}

function setLanguage(lang) {
  currentLang = lang;
  document.getElementById("btn-en")?.classList.toggle("active", lang === "en");
  document.getElementById("btn-kn")?.classList.toggle("active", lang === "kn");

  document.querySelectorAll("[data-en]").forEach(el => {
    el.textContent = lang === "kn" ? el.getAttribute("data-kn") : el.getAttribute("data-en");
  });
  renderBlogPosts();
}

document.getElementById("btn-en")?.addEventListener("click", () => setLanguage("en"));
document.getElementById("btn-kn")?.addEventListener("click", () => setLanguage("kn"));
renderBlogPosts();

// =========================================================
// 2. SUPABASE SYNC HELPER (whatsapp_enquiries)
// =========================================================
async function syncToSupabase(record) {
  if (!CONFIG.SUPABASE_URL || CONFIG.SUPABASE_URL.includes("YOUR_PROJECT_ID")) {
    throw new Error("Supabase URL & Key not configured in app.js yet.");
  }

  const res = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/${CONFIG.SUPABASE_TABLE}`, {
    method: "POST",
    headers: {
      "apikey": CONFIG.SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      "Prefer": "return=representation"
    },
    body: JSON.stringify(record)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }
  return true;
}

// Order / Enquiry Form Submit
document.getElementById("enquiry-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("enquiry-status");
  const btn = document.getElementById("enquiry-submit");

  const name = document.getElementById("cust-name").value.trim();
  const phone = document.getElementById("cust-phone").value.trim();
  const item = document.getElementById("cust-item").value;
  const qty = document.getElementById("cust-qty").value.trim();
  const location = document.getElementById("cust-location").value.trim();
  const notes = document.getElementById("cust-notes").value.trim();

  btn.disabled = true;
  statusEl.style.color = "#123D2A";
  statusEl.textContent = currentLang === "kn" ? "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ..." : "Submitting...";

  const parts = ["[Cloudflare Website Form]", `Item: ${item}`];
  if (qty) parts.push(`Qty: ${qty}`);
  if (location) parts.push(`Location: ${location}`);
  if (notes) parts.push(`Notes: ${notes}`);

  try {
    await syncToSupabase({
      customer_phone: phone,
      customer_name: name,
      message: parts.join(" | "),
      ai_reply: null,
      status: "New"
    });
    statusEl.style.color = "#123D2A";
    statusEl.textContent = currentLang === "kn"
      ? "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಆರ್ಡರ್ / ವಿಚಾರಣೆ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ."
      : "Thank you! Your order/enquiry has been saved.";
    e.target.reset();
  } catch (err) {
    statusEl.style.color = "#B91C1C";
    statusEl.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});

// =========================================================
// 3. FLOATING GEMINI AI CHATBOT
// =========================================================
const chatToggle = document.getElementById("cbc-chat-toggle");
const chatClose = document.getElementById("cbc-chat-close");
const chatBox = document.getElementById("cbc-chat-box");
const chatSend = document.getElementById("cbc-chat-send");
const chatInput = document.getElementById("cbc-chat-input");
const chatPhone = document.getElementById("cbc-chat-phone");
const chatList = document.getElementById("cbc-chat-messages");

chatToggle?.addEventListener("click", () => {
  chatBox.style.display = chatBox.style.display === "block" ? "none" : "block";
});
chatClose?.addEventListener("click", () => {
  chatBox.style.display = "none";
});

function appendChatMsg(text, isUser) {
  const div = document.createElement("div");
  div.className = `chat-msg ${isUser ? "user" : "bot"}`;
  div.textContent = text;
  chatList.appendChild(div);
  chatList.scrollTop = chatList.scrollHeight;
}

async function sendChatMessage() {
  const msg = chatInput.value.trim();
  if (!msg) return;

  appendChatMsg(msg, true);
  chatInput.value = "";
  chatSend.disabled = true;

  if (!CONFIG.GEMINI_API_KEY || CONFIG.GEMINI_API_KEY.includes("YOUR_GEMINI")) {
    appendChatMsg("Gemini API Key ಇನ್ನೂ app.js ನಲ್ಲಿ ಸೆಟ್ ಆಗಿಲ್ಲ.", false);
    chatSend.disabled = false;
    return;
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(CONFIG.GEMINI_MODEL)}:generateContent`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": CONFIG.GEMINI_API_KEY
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{
            text: `You are an AI assistant for Natural Mud Bricks. Reply concisely in the customer's language (Kannada or English).\n${CONFIG.COMPANY_KNOWLEDGE}`
          }]
        },
        contents: [{ role: "user", parts: [{ text: msg }] }]
      })
    });

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "ಉತ್ತರ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.";
    appendChatMsg(reply, false);

    // Optional: log chat to Supabase if configured
    if (CONFIG.SUPABASE_URL && !CONFIG.SUPABASE_URL.includes("YOUR_PROJECT_ID")) {
      syncToSupabase({
        customer_phone: chatPhone.value.trim() || null,
        customer_name: "Website Visitor",
        message: `[Website AI Chat] ${msg}`,
        ai_reply: reply.slice(0, 1500),
        status: "New"
      }).catch(() => {});
    }
  } catch (e) {
    appendChatMsg("Network error occurred.", false);
  } finally {
    chatSend.disabled = false;
  }
}

chatSend?.addEventListener("click", sendChatMessage);
chatInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChatMessage();
});
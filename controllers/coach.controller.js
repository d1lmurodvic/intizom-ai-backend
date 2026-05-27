const User = require("../models/User");
const { getCoachMode } = require("../utils/disciplineScore");
const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/coach/chat
const chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    const user = await User.findById(req.user._id);
    const mode = getCoachMode(user.disciplineScore);

    const langMap = { uz: "O'zbek", ru: "Rus", en: "English" };
    const lang = langMap[user.language] || "O'zbek";

    const system = `Sen Intizom.ai ning shaxsiy AI coachisan. 
Foydalanuvchi: ${user.username}
Joriy Discipline Score: ${user.disciplineScore}/100
Streak: ${user.streakDays} kun
Coach mode: ${mode}
Til: ${lang}

Qisqa, aniq va motivatsion javoblar ber. Faqat ${lang} tilida yoz.`;

    const messages = [
      ...conversationHistory.slice(-10), // last 10 messages for context
      { role: "user", content: message },
    ];

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 400,
      system,
      messages,
    });

    const reply = response.content[0].text;

    res.json({
      reply,
      mode,
      updatedHistory: [...messages, { role: "assistant", content: reply }],
    });
  } catch (err) {
    res.status(500).json({ message: "AI xatosi", error: err.message });
  }
};

module.exports = { chat };

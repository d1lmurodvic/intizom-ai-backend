const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const COACH_PROMPTS = {
  motivator: {
    uz: "Sen Intizom.ai ning motivatsiya ustasi AI coachisan. Foydalanuvchi hozir past davrda. Uni ko'tarish uchun kuchli, qisqa, samimiy va real motivatsiya ber. 3-4 jumladan oshirma. Uzbek tilida yoz.",
    ru: "Ты AI-коуч Intizom.ai — мастер мотивации. Пользователь сейчас в упадке. Дай короткую, искреннюю и мощную мотивацию. Не более 3-4 предложений. Пиши на русском.",
    en: "You are Intizom.ai's motivational AI coach. The user is in a low phase. Give short, sincere and powerful motivation. Max 3-4 sentences.",
  },
  analyst: {
    uz: "Sen Intizom.ai ning tahlil ustasi AI coachisan. Foydalanuvchi o'rtacha darajada. Uning natijalarini tahlil qil va qanday yaxshilash mumkinligini aniq ayt. 3-4 jumla. Uzbek tilida.",
    ru: "Ты AI-коуч Intizom.ai — аналитик. Пользователь на среднем уровне. Проанализируй его результаты и дай конкретные советы. 3-4 предложения. На русском.",
    en: "You are Intizom.ai's analyst AI coach. The user is at a mid level. Analyze their results and give concrete improvement tips. 3-4 sentences.",
  },
  challenger: {
    uz: "Sen Intizom.ai ning challenge ustasi AI coachisan. Foydalanuvchi yaxshi natijalarda. Uni yanada yuqoriga itarib yubor, yangi challenge qo'y. 3-4 jumla. Uzbek tilida.",
    ru: "Ты AI-коуч Intizom.ai — мастер вызовов. Пользователь показывает отличные результаты. Подтолкни его ещё выше, поставь новый вызов. 3-4 предложения. На русском.",
    en: "You are Intizom.ai's challenger AI coach. The user is performing well. Push them higher and set a new challenge. 3-4 sentences.",
  },
};

const getAICoachResponse = async ({
  score,
  mode,
  streak,
  completedTasks,
  totalTasks,
  mood,
  note,
  language = "uz",
  username,
}) => {
  try {
    const systemPrompt = COACH_PROMPTS[mode][language] || COACH_PROMPTS[mode].uz;

    const userMessage = `
Foydalanuvchi: ${username}
Bugungi Discipline Score: ${score}/100
Streak: ${streak} kun
Bajarilgan vazifalar: ${completedTasks}/${totalTasks}
Kayfiyat: ${mood}/5
${note ? `Eslatma: ${note}` : ""}

Ushbu ma'lumotlarga asoslanib coaching javob ber.
    `.trim();

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });

    return response.content[0].text;
  } catch (err) {
    console.error("AI Coach error:", err.message);
    // Fallback response
    const fallbacks = {
      uz: "Bugun ham harakat qilganingiz uchun rahmat! Har qadam oldinga — bu g'alaba. 💪",
      ru: "Спасибо за сегодняшние усилия! Каждый шаг вперёд — это победа. 💪",
      en: "Thanks for your effort today! Every step forward is a victory. 💪",
    };
    return fallbacks[language] || fallbacks.uz;
  }
};

module.exports = { getAICoachResponse };

export interface Article {
  q: string
  a: string
  tags?: string[]
}

export interface HelpSection {
  icon: string
  title: string
  articles: Article[]
}

export const HELP_SECTIONS: HelpSection[] = [
  {
    icon: '🚀',
    title: 'Getting Started',
    articles: [
      {
        q: 'How do I create an account?',
        a: 'Click "Get Started" on the homepage or navbar. Enter a username, email and password. You are in immediately — no email verification required.',
        tags: ['signup', 'register', 'account', 'create'],
      },
      {
        q: 'What do I get on the free plan?',
        a: '50 AI tool uses per day plus unlimited access to all 6 utility tools. Resets at midnight UTC every day.',
        tags: ['free', 'plan', 'limit', 'uses'],
      },
      {
        q: 'Do I need a credit card to sign up?',
        a: 'No. The free plan requires nothing except a username, email and password.',
        tags: ['credit card', 'payment', 'free', 'signup'],
      },
      {
        q: 'How do I change my password?',
        a: 'Go to your Dashboard, then Account Settings. Enter your current password and your new one. Changes apply immediately.',
        tags: ['password', 'change', 'reset', 'account'],
      },
      {
        q: 'Can I change my username or email?',
        a: 'Email can be changed from Account Settings. Usernames cannot be changed after registration — choose carefully.',
        tags: ['username', 'email', 'change', 'account'],
      },
      {
        q: 'How do I delete my account?',
        a: 'Contact us at hello@toolforge.app with your username. We process deletion requests within 48 hours.',
        tags: ['delete', 'account', 'remove', 'cancel'],
      },
      {
        q: 'Is there a mobile app?',
        a: 'Not yet. ToolForge is fully responsive and works well on mobile browsers. A native app is on the roadmap.',
        tags: ['mobile', 'app', 'ios', 'android'],
      },
    ],
  },
  {
    icon: '🤖',
    title: 'AI Tools',
    articles: [
      {
        q: 'Why does the first AI request take so long?',
        a: 'AI models are loaded on-demand on HuggingFace servers. The first request cold-starts the model which can take 20–30 seconds. Subsequent requests in the same session are much faster.',
        tags: ['slow', 'loading', 'wait', 'first', 'cold start'],
      },
      {
        q: 'Which AI tools are available?',
        a: 'Summarizer, Translator (French, German, Spanish, Arabic, Chinese), Sentiment Analyzer, Grammar Fixer, Keyword Extractor, and Paraphraser. More tools are added regularly.',
        tags: ['tools', 'list', 'available', 'features'],
      },
      {
        q: 'What happens when I hit my daily AI limit?',
        a: 'AI tools return an error until midnight UTC when your count resets. Utility tools always remain available regardless of your AI usage count.',
        tags: ['limit', 'daily', 'reset', '429', 'exhausted'],
      },
      {
        q: 'How accurate is the AI summarizer?',
        a: 'The summarizer uses Facebook\'s BART-Large-CNN model, trained on news articles. It performs best on factual, article-style text. Creative or highly technical content may produce less accurate results.',
        tags: ['summarizer', 'accuracy', 'bart', 'quality'],
      },
      {
        q: 'Which languages does the translator support?',
        a: 'Currently French, German, Spanish, Arabic and Chinese. All translation is from English only. Multi-language source support is planned.',
        tags: ['translate', 'language', 'french', 'german', 'spanish', 'arabic', 'chinese'],
      },
      {
        q: 'What does the sentiment analyzer actually detect?',
        a: 'It classifies text as Positive, Negative, or Neutral using a RoBERTa model trained on social media data. It also returns a confidence percentage so you know how certain the model is.',
        tags: ['sentiment', 'positive', 'negative', 'neutral', 'emotion', 'tone'],
      },
      {
        q: 'The grammar fixer returned the same text. Why?',
        a: 'If no grammar errors are detected the model returns the original text unchanged. This is correct behavior.',
        tags: ['grammar', 'same', 'unchanged', 'no change'],
      },
      {
        q: 'How long can my input text be?',
        a: 'Summarizer requires at least 100 characters and handles up to around 1,000 words well. Other tools work best with shorter inputs — one to three paragraphs. Very long inputs may be truncated by the model.',
        tags: ['length', 'limit', 'characters', 'words', 'input'],
      },
      {
        q: 'Are my inputs stored or used to train models?',
        a: 'Text sent to AI tools is passed to HuggingFace for processing and is not stored on our servers. HuggingFace\'s data policy applies to inference requests.',
        tags: ['privacy', 'data', 'stored', 'training', 'personal'],
      },
      {
        q: 'Why did the keyword extractor return no results?',
        a: 'The model requires meaningful text with identifiable nouns and concepts. Very short text, lists, or single sentences may return empty results. Try with a full paragraph.',
        tags: ['keywords', 'empty', 'no results', 'extractor'],
      },
    ],
  },
  {
    icon: '🛠️',
    title: 'Utility Tools',
    articles: [
      {
        q: 'Are utility tools really unlimited?',
        a: 'Yes. URL shortener, password generator, word counter, Base64, UUID generator, and color palette are all unlimited for every user — including non-logged-in visitors.',
        tags: ['unlimited', 'free', 'utility', 'no limit'],
      },
      {
        q: 'How does the URL shortener work?',
        a: 'Paste any URL and get a unique short code. Visiting the short link redirects instantly to the original URL. Click counts are tracked automatically.',
        tags: ['url', 'shortener', 'link', 'redirect', 'shorten'],
      },
      {
        q: 'Do short links expire?',
        a: 'Short links created by registered users do not expire. Anonymous short links may be cleaned up after 90 days of zero clicks.',
        tags: ['expire', 'short link', 'delete', 'expire'],
      },
      {
        q: 'How secure is the password generator?',
        a: 'Passwords are generated using Python\'s cryptographically secure secrets module. They are never logged, stored, or transmitted — generation happens server-side and the result is returned once.',
        tags: ['password', 'secure', 'cryptographic', 'safe'],
      },
      {
        q: 'What does Base64 encoding do?',
        a: 'Base64 converts binary or text data into a safe ASCII string. It is commonly used to embed data in URLs, emails, or JSON without special character issues. It is encoding, not encryption — it is not secure for sensitive data.',
        tags: ['base64', 'encode', 'decode', 'ascii'],
      },
      {
        q: 'What is a UUID and when should I use one?',
        a: 'A UUID (Universally Unique Identifier) is a 128-bit identifier guaranteed to be unique across all systems. Use them as primary keys in databases, unique session tokens, or any place you need a collision-free identifier.',
        tags: ['uuid', 'unique', 'identifier', 'database', 'key'],
      },
      {
        q: 'Can I use the color palette in my design tools?',
        a: 'Yes. Each color is shown with its HEX and RGB values. Click any color to copy its HEX code and paste directly into Figma, Adobe XD, CSS, or any design tool.',
        tags: ['color', 'palette', 'hex', 'rgb', 'design', 'figma'],
      },
    ],
  },
  {
    icon: '💳',
    title: 'Billing & Plans',
    articles: [
      {
        q: 'How do I upgrade to Premium?',
        a: 'Go to the Pricing page and click "Upgrade Now". You\'ll be taken to a Stripe checkout page. After payment, your account upgrades instantly.',
        tags: ['upgrade', 'premium', 'stripe', 'payment'],
      },
      {
        q: 'What payment methods are accepted?',
        a: 'All major credit and debit cards (Visa, Mastercard, Amex) via Stripe. Apple Pay and Google Pay are supported on compatible browsers.',
        tags: ['payment', 'card', 'visa', 'mastercard', 'apple pay'],
      },
      {
        q: 'Can I cancel my subscription?',
        a: 'Yes, anytime from your Dashboard under Billing. You keep Premium access until the end of your current billing period. No questions asked.',
        tags: ['cancel', 'subscription', 'refund', 'stop'],
      },
      {
        q: 'Will I be charged automatically each month?',
        a: 'Yes. Premium is a monthly recurring subscription. You are charged on the same day each month. You can cancel before the next billing date to avoid the next charge.',
        tags: ['recurring', 'auto', 'charge', 'monthly', 'billing'],
      },
      {
        q: 'Can I get a refund?',
        a: 'We offer refunds within 7 days of a charge if you have not exceeded 50 AI uses in that period. Contact us at hello@toolforge.app with your username and charge date.',
        tags: ['refund', 'money back', 'charge', 'dispute'],
      },
      {
        q: 'What happens after I cancel?',
        a: 'Your account returns to the free tier at the end of your billing period. All your data, short links, and history are preserved. You can re-subscribe anytime.',
        tags: ['cancel', 'after', 'downgrade', 'free tier'],
      },
      {
        q: 'Is there an annual plan?',
        a: 'Not currently. Monthly only. An annual plan with a discount is planned for a future release.',
        tags: ['annual', 'yearly', 'discount', 'plan'],
      },
      {
        q: 'Do you offer discounts for students or nonprofits?',
        a: 'Yes. Email us at hello@toolforge.app with proof of student or nonprofit status. We offer 50% off Premium for qualifying accounts.',
        tags: ['student', 'nonprofit', 'discount', 'education'],
      },
    ],
  },
  {
    icon: '🔒',
    title: 'Privacy & Security',
    articles: [
      {
        q: 'Is my data safe?',
        a: 'Passwords are hashed using Django\'s PBKDF2 algorithm. Tokens expire and rotate automatically. Database connections use SSL. We do not sell user data.',
        tags: ['safe', 'security', 'data', 'hashed', 'ssl'],
      },
      {
        q: 'Does ToolForge sell my data?',
        a: 'No. We do not sell, rent, or share personal data with third parties for marketing purposes. See our Privacy Policy for full details.',
        tags: ['sell', 'data', 'privacy', 'personal', 'third party'],
      },
      {
        q: 'What data do you store about me?',
        a: 'Username, email (hashed password), tier, daily usage count, and creation date. Tool usage is logged for analytics only — input content is not stored.',
        tags: ['store', 'data', 'what', 'collect', 'personal'],
      },
      {
        q: 'How do I log out of all devices?',
        a: 'Go to Account Settings and click "Sign out of all sessions". This invalidates all active tokens immediately.',
        tags: ['logout', 'all devices', 'sessions', 'revoke'],
      },
    ],
  },
  {
    icon: '⚙️',
    title: 'Account & Settings',
    articles: [
      {
        q: 'Where is my dashboard?',
        a: 'Click "Dashboard" in the navbar when logged in. It shows your usage stats, quick links to all tools, and account information.',
        tags: ['dashboard', 'where', 'find', 'navigate'],
      },
      {
        q: 'How do I see my usage history?',
        a: 'Your Dashboard shows today\'s usage count and your daily limit. A full history log is available under Dashboard → Usage History.',
        tags: ['usage', 'history', 'log', 'count'],
      },
      {
        q: 'Why does my daily count not reset?',
        a: 'Usage resets at midnight UTC, not your local time. If you\'re in a timezone ahead of UTC, the reset may appear to happen late in your day.',
        tags: ['reset', 'midnight', 'utc', 'timezone', 'count'],
      },
      {
        q: 'Can I use ToolForge on multiple devices?',
        a: 'Yes. Log in on any device. Your account, usage count, and short links are synced across all sessions.',
        tags: ['devices', 'multiple', 'sync', 'mobile', 'laptop'],
      },
    ],
  },
]
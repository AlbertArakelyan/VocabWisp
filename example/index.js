const { Telegraf } = require('telegraf');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();

// YOUR PERSONAL CONFIGURATION
const BOT_TOKEN = process.env.BOT_TOKEN;  // Get from @BotFather
const MY_USER_ID = Number(process.env.MY_USER_ID); // Get from @userinfobot - YOUR Telegram ID

const bot = new Telegraf(BOT_TOKEN);

// Initialize SQLite database (simplified - no users table needed)
const db = new sqlite3.Database('my_vocabwisp.db');

// Create tables (no users table needed since it's just you!)
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word TEXT NOT NULL,
    meaning TEXT NOT NULL,
    topic TEXT DEFAULT 'general',
    times_shown INTEGER DEFAULT 0,
    last_shown DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT UNIQUE,
    is_active BOOLEAN DEFAULT 1
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY,
    interval_minutes INTEGER DEFAULT 60,
    is_active BOOLEAN DEFAULT 1
  )`);

  // Initialize default settings
  db.run(`INSERT OR IGNORE INTO settings (id, interval_minutes, is_active) VALUES (1, 60, 1)`);
});

// Helper functions (simplified - no user_id parameters needed)
const addWord = (word, meaning, topic = 'general') => {
  return new Promise((resolve) => {
    db.run('INSERT INTO words (word, meaning, topic) VALUES (?, ?, ?)',
      [word, meaning, topic], function(err) {
        if (!err) {
          // Also ensure topic exists
          db.run('INSERT OR IGNORE INTO topics (topic) VALUES (?)', [topic]);
        }
        resolve(!err);
      });
  });
};

const getRandomWord = () => {
  return new Promise((resolve) => {
    const query = `
      SELECT w.* FROM words w 
      JOIN topics t ON w.topic = t.topic
      WHERE t.is_active = 1
      ORDER BY RANDOM() 
      LIMIT 1
    `;
    db.get(query, (err, row) => {
      resolve(row);
    });
  });
};

const updateWordShown = (wordId) => {
  db.run('UPDATE words SET times_shown = times_shown + 1, last_shown = CURRENT_TIMESTAMP WHERE id = ?', [wordId]);
};

const getStats = () => {
  return new Promise((resolve) => {
    const query = `
      SELECT 
        COUNT(*) as total_words,
        COUNT(DISTINCT topic) as total_topics,
        SUM(times_shown) as total_reviews
      FROM words w
      JOIN topics t ON w.topic = t.topic
      WHERE t.is_active = 1
    `;
    db.get(query, (err, row) => {
      resolve(row || { total_words: 0, total_topics: 0, total_reviews: 0 });
    });
  });
};

const getTopics = () => {
  return new Promise((resolve) => {
    db.all('SELECT topic, is_active FROM topics ORDER BY topic', (err, rows) => {
      resolve(rows || []);
    });
  });
};

const toggleTopic = (topic) => {
  return new Promise((resolve) => {
    db.run('UPDATE topics SET is_active = NOT is_active WHERE topic = ?',
      [topic], function(err) {
        resolve(!err && this.changes > 0);
      });
  });
};

const getSettings = () => {
  return new Promise((resolve) => {
    db.get('SELECT * FROM settings WHERE id = 1', (err, row) => {
      resolve(row || { interval_minutes: 60, is_active: 1 });
    });
  });
};

const updateSettings = (interval_minutes, is_active) => {
  return new Promise((resolve) => {
    db.run('UPDATE settings SET interval_minutes = ?, is_active = ? WHERE id = 1',
      [interval_minutes, is_active], function(err) {
        resolve(!err);
      });
  });
};

// Security: Only respond to YOUR messages
bot.use((ctx, next) => {
  if (ctx.from.id !== MY_USER_ID) {
    return ctx.reply('🚫 This is Albert\'s personal bot!');
  }
  return next();
});

// Bot commands
bot.start(async (ctx) => {
  ctx.reply(`🎯 Welcome to Your Personal VocabWisp!

I'll help you learn vocabulary through spaced repetition. Here's what I can do:

📝 /add <word> <meaning> - Add a new word
📝 /add <word> <meaning> [topic] - Add word to specific topic
📚 /topics - Manage your topics
⏰ /interval <minutes> - Set notification interval
📊 /stats - View your progress  
🔕 /pause - Pause notifications
▶️ /resume - Resume notifications
🎯 /vocab - Get random word now
❓ /help - Show this menu

Let's start! Add your first word: /add hello привет`);
});

bot.command('add', async (ctx) => {
  const text = ctx.message.text.slice(4).trim(); // Remove "/add" and trim
  
  if (!text) {
    return ctx.reply('❌ Usage: /add <word> <meaning> [topic]\nExample: /add hello привет general\nOr: /add hassle "annoying situation" english_b2');
  }
  
  // Parse with quote support
  const parseArgs = (input) => {
    const args = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < input.length; i++) {
      const char = input[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ' ' && !inQuotes) {
        if (current) {
          args.push(current);
          current = '';
        }
      } else {
        current += char;
      }
    }
    
    if (current) {
      args.push(current);
    }
    
    return args;
  };
  
  const args = parseArgs(text);
  
  if (args.length < 2) {
    return ctx.reply('❌ Need at least word and meaning\nExample: /add hello привет\nOr: /add hassle "annoying situation" english_b2');
  }
  
  const word = args[0];
  const meaning = args[1];
  const topic = args[2] || 'general';
  
  const success = await addWord(word, meaning, topic);
  
  if (success) {
    ctx.reply(`✅ Added "${word}" → "${meaning}" to topic "${topic}"`);
  } else {
    ctx.reply('❌ Failed to add word. Try again!');
  }
});

bot.command('topics', async (ctx) => {
  const topics = await getTopics();
  
  if (topics.length === 0) {
    return ctx.reply('📚 No topics yet. Add some words first with /add');
  }
  
  let message = '📚 Your Topics:\n\n';
  topics.forEach(topic => {
    const status = topic.is_active ? '🟢' : '🔴';
    message += `${status} ${topic.topic}\n`;
  });
  
  message += '\nToggle topics: /toggle <topic_name>';
  ctx.reply(message);
});

bot.command('toggle', async (ctx) => {
  const topic = ctx.message.text.split(' ').slice(1).join(' ');
  
  if (!topic) {
    return ctx.reply('❌ Usage: /toggle <topic_name>');
  }
  
  const success = await toggleTopic(topic);
  
  if (success) {
    ctx.reply(`✅ Toggled topic "${topic}"`);
  } else {
    ctx.reply(`❌ Topic "${topic}" not found`);
  }
});

bot.command('interval', async (ctx) => {
  const minutes = parseInt(ctx.message.text.split(' ')[1]);
  
  if (!minutes || minutes < 1 || minutes > 1440) {
    return ctx.reply('❌ Usage: /interval <minutes>\nExample: /interval 30\n(1-1440 minutes allowed)');
  }
  
  const settings = await getSettings();
  await updateSettings(minutes, settings.is_active);
  ctx.reply(`⏰ Interval set to ${minutes} minutes`);
});

bot.command('stats', async (ctx) => {
  const stats = await getStats();
  const settings = await getSettings();
  
  const message = `📊 Your VocabWisp Stats:

📝 Total Words: ${stats.total_words}
📚 Active Topics: ${stats.total_topics}  
🔄 Total Reviews: ${stats.total_reviews}
⏰ Current Interval: ${settings.interval_minutes} minutes
${settings.is_active ? '🟢 Status: Active' : '🔴 Status: Paused'}`;

  ctx.reply(message);
});

bot.command('vocab', async (ctx) => {
  const word = await getRandomWord();
  
  if (!word) {
    return ctx.reply('📚 No active words! Add some words or check your topics with /topics');
  }
  
  updateWordShown(word.id);
  
  // Simple plain text message - no formatting at all
  ctx.reply(`🎯 ${word.word}

💡 ${word.meaning}
📚 Topic: ${word.topic}
📊 Shown ${word.times_shown + 1} times

Keep learning! 💪`);
});

bot.command('pause', async (ctx) => {
  const settings = await getSettings();
  await updateSettings(settings.interval_minutes, false);
  ctx.reply('🔕 VocabWisp paused. Use /resume to continue.');
});

bot.command('resume', async (ctx) => {
  const settings = await getSettings();
  await updateSettings(settings.interval_minutes, true);
  ctx.reply('▶️ VocabWisp resumed!');
});

bot.help((ctx) => {
  ctx.reply(`🎯 VocabWisp Commands:

📝 /add <word> <meaning> [topic] - Add new word
📚 /topics - View and manage topics
🔄 /toggle <topic> - Enable/disable topic
⏰ /interval <minutes> - Set notification frequency
📊 /stats - View learning statistics
🔕 /pause - Pause notifications
▶️ /resume - Resume notifications
🎯 /vocab - Get random word now

Examples:
/add hello привет
/add bonjour hello french
/interval 45
/toggle french
/vocab`);
});

// Automatic vocabulary notification system (simplified for one user)
const sendVocabNotification = async () => {
  const settings = await getSettings();
  
  if (!settings.is_active) {
    return; // Skip if paused
  }
  
  const word = await getRandomWord();
  
  if (word) {
    // Use plain text to avoid Markdown parsing issues
    const message = `🎯 VocabWisp!

📝 ${word.word}
💡 ${word.meaning}
📚 Topic: ${word.topic}

Keep it up! 💪`;

    try {
      await bot.telegram.sendMessage(MY_USER_ID, message);
      updateWordShown(word.id);
    } catch (error) {
      console.log(`Failed to send notification:`, error.message);
    }
  }
};

// Simple notification scheduler (checks every minute)
let notificationTimer = null;

const startNotificationScheduler = async () => {
  if (notificationTimer) {
    clearInterval(notificationTimer);
  }
  
  notificationTimer = setInterval(async () => {
    const settings = await getSettings();
    
    if (!settings.is_active) {
      return; // Skip if paused
    }
    
    // Simple time-based check (in real app, you'd use proper job scheduling)
    const now = Date.now();
    const intervalMs = settings.interval_minutes * 60 * 1000;
    
    // For demo: send notification every interval (improve this with proper scheduling)
    if (now % intervalMs < 60000) { // Rough approximation
      await sendVocabNotification();
    }
  }, 60000); // Check every minute
};

// Start the notification scheduler
startNotificationScheduler();

// Error handling
bot.catch((err, ctx) => {
  console.error('Bot error:', err);
  if (ctx) {
    ctx.reply('❌ Something went wrong. Please try again!');
  }
});

// Start the bot
console.log('🚀 Personal VocabWisp bot starting...');
console.log(`👤 Configured for User ID: ${MY_USER_ID}`);
bot.launch();

// Graceful shutdown
process.once('SIGINT', () => {
  console.log('Stopping bot...');
  if (notificationTimer) clearInterval(notificationTimer);
  bot.stop('SIGINT');
  db.close();
});

process.once('SIGTERM', () => {
  console.log('Stopping bot...');
  if (notificationTimer) clearInterval(notificationTimer);
  bot.stop('SIGTERM');  
  db.close();
});

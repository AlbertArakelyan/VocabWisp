use rusqlite::{Connection, OptionalExtension};
use std::sync::{Arc, Mutex};

use crate::models::{GetWordsParams, Settings, Topic, Word};

pub struct DbState(pub Arc<Mutex<Connection>>);

pub fn init(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS words (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            word TEXT NOT NULL,
            meaning TEXT NOT NULL,
            topic TEXT DEFAULT 'general',
            times_shown INTEGER DEFAULT 0,
            last_shown DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic TEXT UNIQUE,
            is_active BOOLEAN DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY,
            interval_minutes INTEGER DEFAULT 60,
            is_active BOOLEAN DEFAULT 0
        );

        INSERT OR IGNORE INTO settings (id, interval_minutes, is_active) VALUES (1, 60, 0);",
    )
    .map_err(|e| e.to_string())
}

pub fn add_word(conn: &Connection, word: &str, meaning: &str, topic: &str) -> Result<(), String> {
    // New topics start switched on. An existing topic keeps its current state.
    conn.execute(
        "INSERT OR IGNORE INTO topics (topic, is_active) VALUES (?1, 1)",
        [topic],
    )
    .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO words (word, meaning, topic) VALUES (?1, ?2, ?3)",
        [word, meaning, topic],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

pub fn get_all_word_names(conn: &Connection) -> Result<Vec<String>, String> {
    let mut stmt = conn
        .prepare("SELECT word FROM words")
        .map_err(|e| e.to_string())?;

    let words = stmt
        .query_map([], |row| row.get(0))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(words)
}

pub fn update_word(conn: &Connection, id: i64, word: &str, meaning: &str) -> Result<(), String> {
    conn.execute(
        "UPDATE words SET word = ?1, meaning = ?2 WHERE id = ?3",
        rusqlite::params![word, meaning, id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

pub fn delete_word(conn: &Connection, id: i64) -> Result<(), String> {
    conn.execute("DELETE FROM words WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;

    Ok(())
}

pub fn get_topics(conn: &Connection) -> Result<Vec<Topic>, String> {
    let mut stmt = conn
        .prepare("SELECT id, topic, is_active FROM topics ORDER BY topic")
        .map_err(|e| e.to_string())?;

    let topics = stmt
        .query_map([], |row| {
            Ok(Topic {
                id: row.get(0)?,
                topic: row.get(1)?,
                is_active: row.get::<_, i64>(2)? != 0,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(topics)
}

pub fn toggle_topic(conn: &Connection, topic: &str) -> Result<bool, String> {
    let changes = conn
        .execute(
            "UPDATE topics SET is_active = NOT is_active WHERE topic = ?1",
            [topic],
        )
        .map_err(|e| e.to_string())?;

    Ok(changes > 0)
}

pub fn get_settings(conn: &Connection) -> Result<Settings, String> {
    conn.query_row("SELECT id, interval_minutes, is_active FROM settings WHERE id = 1", [], |row| {
        Ok(Settings {
            id: row.get(0)?,
            interval_minutes: row.get(1)?,
            is_active: row.get::<_, i64>(2)? != 0,
        })
    })
    .map_err(|e| e.to_string())
}

pub fn update_settings(
    conn: &Connection,
    interval_minutes: i64,
    is_active: bool,
) -> Result<(), String> {
    conn.execute(
        "UPDATE settings SET interval_minutes = ?1, is_active = ?2 WHERE id = 1",
        rusqlite::params![interval_minutes, is_active],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

pub fn get_random_word(conn: &Connection) -> Result<Option<Word>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT w.id, w.word, w.meaning, w.topic, w.times_shown, w.last_shown, w.created_at
             FROM words w
             JOIN topics t ON w.topic = t.topic
             WHERE t.is_active = 1
             ORDER BY RANDOM()
             LIMIT 1",
        )
        .map_err(|e| e.to_string())?;

    let word = stmt
        .query_row([], |row| {
            Ok(Word {
                id: row.get(0)?,
                word: row.get(1)?,
                meaning: row.get(2)?,
                topic: row.get(3)?,
                times_shown: row.get(4)?,
                last_shown: row.get(5)?,
                created_at: row.get(6)?,
            })
        })
        .optional()
        .map_err(|e| e.to_string())?;

    Ok(word)
}

pub fn get_words_by_topic(conn: &Connection, params: &GetWordsParams) -> Result<Vec<Word>, String> {
    // Whitelist the sort column and direction — SQLite cannot bind identifiers
    // or ASC/DESC as parameters, so anything not recognised falls back safely.
    let sort_column = match params.sort_field.as_str() {
        "meaning" => "meaning",
        _ => "word",
    };
    let sort_direction = match params.sort_direction.to_lowercase().as_str() {
        "desc" => "DESC",
        _ => "ASC",
    };

    // Search matches the word column with `includes` semantics; the term is
    // still bound (?2) so it stays injection-safe.
    let search = params.search.as_deref().unwrap_or("").trim();
    let sql = format!(
        "SELECT id, word, meaning, topic, times_shown, last_shown, created_at
         FROM words
         WHERE topic = (SELECT topic FROM topics WHERE id = ?1)
           AND word LIKE '%' || ?2 || '%'
         ORDER BY {} {}",
        sort_column, sort_direction
    );

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;

    let words = stmt
        .query_map(rusqlite::params![params.topic_id, search], |row| {
            Ok(Word {
                id: row.get(0)?,
                word: row.get(1)?,
                meaning: row.get(2)?,
                topic: row.get(3)?,
                times_shown: row.get(4)?,
                last_shown: row.get(5)?,
                created_at: row.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(words)
}

pub fn update_word_shown(conn: &Connection, word_id: i64) -> Result<(), String> {
    conn.execute(
        "UPDATE words SET times_shown = times_shown + 1, last_shown = CURRENT_TIMESTAMP WHERE id = ?1",
        [word_id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn new_topics_start_active_and_keep_their_state() {
        let conn = Connection::open_in_memory().unwrap();
        init(&conn).unwrap();

        add_word(&conn, "hello", "bonjour", "general").unwrap();
        assert!(get_topics(&conn).unwrap()[0].is_active);
        assert!(get_random_word(&conn).unwrap().is_some());

        // Adding a word to a switched-off topic must not switch it back on.
        toggle_topic(&conn, "general").unwrap();
        add_word(&conn, "bye", "au revoir", "general").unwrap();
        assert!(!get_topics(&conn).unwrap()[0].is_active);
        assert!(get_random_word(&conn).unwrap().is_none());
    }
}

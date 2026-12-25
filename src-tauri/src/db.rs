use rusqlite::{Connection, ErrorCode, OptionalExtension};
use std::sync::{Arc, Mutex};

use crate::models::{GetWordsParams, Topic, Word};

pub struct OpenDatabase {
    pub path: String,
    pub conn: Connection,
}

/// The one open database, or `None` until the user creates or opens one.
pub struct DbState(pub Arc<Mutex<Option<OpenDatabase>>>);

impl DbState {
    pub fn with_conn<T>(
        &self,
        run: impl FnOnce(&mut Connection) -> Result<T, String>,
    ) -> Result<T, String> {
        let mut current = self.0.lock().map_err(|e| e.to_string())?;
        let database = current.as_mut().ok_or("No database is open")?;
        run(&mut database.conn)
    }
}

/// Words belong to a topic by its name: renaming the topic renames it in its
/// words, and deleting it deletes them.
const TOPIC_RELATION: &str = "REFERENCES topics (topic) ON UPDATE CASCADE ON DELETE CASCADE";

pub fn init(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(&format!(
        "CREATE TABLE IF NOT EXISTS words (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            word TEXT NOT NULL,
            meaning TEXT NOT NULL,
            topic TEXT {TOPIC_RELATION},
            description TEXT NOT NULL DEFAULT '',
            times_shown INTEGER DEFAULT 0,
            last_shown DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic TEXT UNIQUE,
            is_active BOOLEAN DEFAULT 1
        );"
    ))
    .map_err(|e| e.to_string())
}

/// Adds what databases from older versions are missing.
pub fn migrate(conn: &Connection) -> Result<(), String> {
    // Added after 0.4.0.
    if conn.prepare("SELECT description FROM words").is_err() {
        conn.execute_batch("ALTER TABLE words ADD COLUMN description TEXT NOT NULL DEFAULT ''")
            .map_err(|e| e.to_string())?;
    }

    // Added after 0.5.0.
    let has_topic_relation: bool = conn
        .query_row(
            "SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('words'))",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    if !has_topic_relation {
        relate_words_to_topics(conn).map_err(|e| e.to_string())?;
    }

    Ok(())
}

/// SQLite can't add a foreign key to an existing column, so `topic` is replaced
/// by a copy that has one.
fn relate_words_to_topics(conn: &Connection) -> rusqlite::Result<()> {
    // Rolled back when dropped without a commit.
    let tx = conn.unchecked_transaction()?;
    // A word whose topic is missing would break the new relation.
    tx.execute_batch(&format!(
        "INSERT OR IGNORE INTO topics (topic, is_active)
            SELECT DISTINCT topic, 1 FROM words WHERE topic IS NOT NULL;

        ALTER TABLE words ADD COLUMN related_topic TEXT {TOPIC_RELATION};
        UPDATE words SET related_topic = topic;
        ALTER TABLE words DROP COLUMN topic;
        ALTER TABLE words RENAME COLUMN related_topic TO topic;"
    ))?;
    tx.commit()
}

/// Whether this is a VocabWisp database of any version, so what `migrate` adds
/// is not checked. Only reads.
pub fn has_schema(conn: &Connection) -> bool {
    [
        "SELECT id, word, meaning, topic, times_shown, last_shown, created_at FROM words",
        "SELECT id, topic, is_active FROM topics",
    ]
    .iter()
    .all(|sql| conn.prepare(sql).is_ok())
}

pub fn add_word(
    conn: &Connection,
    word: &str,
    meaning: &str,
    topic: &str,
    description: &str,
) -> Result<(), String> {
    // New topics start switched on. An existing topic keeps its current state.
    conn.execute(
        "INSERT OR IGNORE INTO topics (topic, is_active) VALUES (?1, 1)",
        [topic],
    )
    .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO words (word, meaning, topic, description) VALUES (?1, ?2, ?3, ?4)",
        [word, meaning, topic, description],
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

pub fn update_word(
    conn: &Connection,
    id: i64,
    word: &str,
    meaning: &str,
    description: &str,
) -> Result<(), String> {
    conn.execute(
        "UPDATE words SET word = ?1, meaning = ?2, description = ?3 WHERE id = ?4",
        rusqlite::params![word, meaning, description, id],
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

/// Error messages are shown to the user as they are.
pub fn rename_topic(conn: &Connection, id: i64, topic: &str) -> Result<(), String> {
    let changes = conn
        .execute("UPDATE topics SET topic = ?1 WHERE id = ?2", rusqlite::params![topic, id])
        .map_err(|e| match e.sqlite_error_code() {
            Some(ErrorCode::ConstraintViolation) => {
                format!("A topic named \"{topic}\" already exists")
            }
            _ => format!("Couldn't rename the topic: {e}"),
        })?;

    if changes == 0 {
        return Err("This topic no longer exists".into());
    }
    Ok(())
}

/// Also deletes the topic's words, through the foreign key.
pub fn delete_topic(conn: &Connection, id: i64) -> Result<(), String> {
    conn.execute("DELETE FROM topics WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;

    Ok(())
}

pub fn get_random_word(conn: &Connection) -> Result<Option<Word>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT w.id, w.word, w.meaning, w.topic, w.times_shown, w.last_shown, w.created_at, w.description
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
                description: row.get(7)?,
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
        "SELECT id, word, meaning, topic, times_shown, last_shown, created_at, description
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
                description: row.get(7)?,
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

        add_word(&conn, "hello", "bonjour", "general", "").unwrap();
        assert!(get_topics(&conn).unwrap()[0].is_active);
        assert!(get_random_word(&conn).unwrap().is_some());

        // Adding a word to a switched-off topic must not switch it back on.
        toggle_topic(&conn, "general").unwrap();
        add_word(&conn, "bye", "au revoir", "general", "").unwrap();
        assert!(!get_topics(&conn).unwrap()[0].is_active);
        assert!(get_random_word(&conn).unwrap().is_none());
    }

    fn topic_id(conn: &Connection, name: &str) -> i64 {
        let topics = get_topics(conn).unwrap();
        topics.iter().find(|t| t.topic == name).unwrap().id
    }

    fn words_of(conn: &Connection, topic_id: i64) -> Vec<String> {
        let params = GetWordsParams {
            topic_id,
            sort_field: "word".into(),
            sort_direction: "asc".into(),
            search: None,
        };
        let words = get_words_by_topic(conn, &params).unwrap();
        words.into_iter().map(|w| w.word).collect()
    }

    #[test]
    fn renaming_a_topic_keeps_its_words_and_rejects_taken_names() {
        let conn = Connection::open_in_memory().unwrap();
        init(&conn).unwrap();
        add_word(&conn, "hello", "bonjour", "fr", "").unwrap();
        add_word(&conn, "hola", "hello", "es", "").unwrap();
        let id = topic_id(&conn, "fr");

        rename_topic(&conn, id, "French").unwrap();
        assert_eq!(topic_id(&conn, "French"), id);
        assert_eq!(words_of(&conn, id), ["hello"]);

        let error = rename_topic(&conn, id, "es").unwrap_err();
        assert!(error.contains("already exists"), "{error}");
        assert_eq!(words_of(&conn, id), ["hello"]);
        assert!(rename_topic(&conn, 999, "new").is_err());
    }

    #[test]
    fn deleting_a_topic_deletes_only_its_words() {
        let conn = Connection::open_in_memory().unwrap();
        init(&conn).unwrap();
        add_word(&conn, "hello", "bonjour", "fr", "").unwrap();
        add_word(&conn, "bye", "au revoir", "fr", "").unwrap();
        add_word(&conn, "hola", "hello", "es", "").unwrap();

        delete_topic(&conn, topic_id(&conn, "fr")).unwrap();
        assert_eq!(get_all_word_names(&conn).unwrap(), ["hola"]);
        assert_eq!(get_topics(&conn).unwrap().len(), 1);
    }
}

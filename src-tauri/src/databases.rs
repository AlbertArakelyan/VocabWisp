//! Creating, opening and switching between database files. Error messages from
//! this module are shown to the user as they are.

use std::fs::{self, OpenOptions};
use std::io::ErrorKind;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use rusqlite::{Connection, DatabaseName, OpenFlags};

use crate::config::ConfigStore;
use crate::db::{self, OpenDatabase};
use crate::models::DatabaseInfo;

const EXTENSION: &str = "db";

pub fn info(path: &str) -> DatabaseInfo {
    let name = Path::new(path)
        .file_stem()
        .map(|stem| stem.to_string_lossy().into_owned())
        .unwrap_or_else(|| path.to_string());

    DatabaseInfo { name, path: path.to_string() }
}

/// Creates `<name>.db` in the folder and switches to it.
pub fn create_and_switch(
    config: &mut ConfigStore,
    current: &Mutex<Option<OpenDatabase>>,
    name: &str,
    directory: &str,
) -> Result<(), String> {
    let database = create(name, directory)?;
    let path = PathBuf::from(&database.path);

    // Without this, trying again would fail because the file already exists.
    switch(config, current, database).inspect_err(|_| {
        let _ = fs::remove_file(path);
    })
}

/// Opens an existing database file and switches to it.
pub fn open_and_switch(
    config: &mut ConfigStore,
    current: &Mutex<Option<OpenDatabase>>,
    path: &str,
) -> Result<(), String> {
    switch(config, current, open(path)?)
}

/// Replaces the open database, unless the choice can't be saved.
fn switch(
    config: &mut ConfigStore,
    current: &Mutex<Option<OpenDatabase>>,
    database: OpenDatabase,
) -> Result<(), String> {
    let mut current = current.lock().map_err(|e| e.to_string())?;
    config.update(|c| c.add_recent_database(&database.path))?;
    *current = Some(database);
    Ok(())
}

fn validate_name(name: &str) -> Result<(), String> {
    let is_allowed = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '_';
    if name.is_empty() || !name.chars().all(is_allowed) {
        return Err("Use only letters, numbers, dashes and underscores in the name".into());
    }

    // Windows treats these as devices, even with an extension. They are refused
    // everywhere so that a database can be moved between systems.
    let upper = name.to_ascii_uppercase();
    let is_numbered_port = upper.len() == 4
        && (upper.starts_with("COM") || upper.starts_with("LPT"))
        && upper.ends_with(|c: char| c.is_ascii_digit());
    if is_numbered_port || ["CON", "PRN", "AUX", "NUL"].contains(&upper.as_str()) {
        return Err(format!("\"{name}\" is reserved by Windows. Choose another name"));
    }

    Ok(())
}

fn create(name: &str, directory: &str) -> Result<OpenDatabase, String> {
    validate_name(name)?;

    let file_name = format!("{name}.{EXTENSION}");
    let path = Path::new(directory).join(&file_name);

    // `create_new` never touches a file that is already there.
    OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&path)
        .map_err(|e| match e.kind() {
            ErrorKind::AlreadyExists => {
                format!("A file named \"{file_name}\" already exists in this folder")
            }
            _ => format!("Couldn't create the database in this folder: {e}"),
        })?;

    let result = connect(&path).and_then(|conn| {
        db::init(&conn)?;
        Ok(OpenDatabase { path: path.to_string_lossy().into_owned(), conn })
    });

    result.map_err(|e| {
        let _ = fs::remove_file(&path);
        format!("Couldn't create the database: {e}")
    })
}

/// Never creates a file, and only changes a VocabWisp database from an older
/// version, to add what it is missing.
pub fn open(path: &str) -> Result<OpenDatabase, String> {
    let name = info(path).name;
    if !Path::new(path).is_file() {
        return Err(format!("Couldn't find the database \"{name}\""));
    }

    let conn = connect(Path::new(path))
        .map_err(|e| format!("Couldn't open the database \"{name}\": {e}"))?;

    if !db::has_schema(&conn) {
        return Err("This file is not a VocabWisp database".into());
    }

    // SQLite quietly falls back to reading only when it can't write.
    if conn.is_readonly(DatabaseName::Main).map_err(|e| e.to_string())? {
        return Err(format!("The database \"{name}\" is read-only"));
    }

    db::migrate(&conn).map_err(|e| format!("Couldn't update the database \"{name}\": {e}"))?;

    Ok(OpenDatabase { path: path.to_string(), conn })
}

/// Leaves out the flag that creates missing files.
fn connect(path: &Path) -> Result<Connection, String> {
    let flags = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_NO_MUTEX;
    let conn = Connection::open_with_flags(path, flags).map_err(|e| e.to_string())?;
    // SQLite keeps this per connection. Deleting a topic relies on it.
    conn.pragma_update(None, "foreign_keys", true)
        .map_err(|e| e.to_string())?;
    Ok(conn)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::test_utils::TempDir;

    fn path_in(dir: &TempDir, file: &str) -> String {
        dir.path().join(file).to_string_lossy().into_owned()
    }

    fn dir_str(dir: &TempDir) -> &str {
        dir.path().to_str().unwrap()
    }

    #[test]
    fn names_allow_only_letters_numbers_dashes_and_underscores() {
        for name in ["words", "My-Words_2", "7", "-", "console", "COM10"] {
            assert!(validate_name(name).is_ok(), "{name}");
        }
        for name in [
            "", " ", "my words", "a.db", "a/b", "a\\b", "..", "é", "слова", "a\n", "con", "NUL",
            "com1", "LPT9",
        ] {
            assert!(validate_name(name).is_err(), "{name:?}");
        }
    }

    #[test]
    fn creates_a_database_that_can_be_opened_again() {
        let dir = TempDir::new();
        let created = create("french", dir_str(&dir)).unwrap();
        db::add_word(&created.conn, "hello", "bonjour", "general", "").unwrap();
        let path = created.path.clone();
        drop(created);

        assert_eq!(path, path_in(&dir, "french.db"));
        let opened = open(&path).unwrap();
        assert_eq!(db::get_all_word_names(&opened.conn).unwrap(), ["hello"]);
    }

    #[test]
    fn opening_an_older_database_keeps_its_words_and_adds_descriptions() {
        let dir = TempDir::new();
        let path = path_in(&dir, "old.db");
        Connection::open(&path)
            .unwrap()
            .execute_batch(
                "CREATE TABLE words (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    word TEXT NOT NULL,
                    meaning TEXT NOT NULL,
                    topic TEXT DEFAULT 'general',
                    times_shown INTEGER DEFAULT 0,
                    last_shown DATETIME,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE topics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic TEXT UNIQUE,
                    is_active BOOLEAN DEFAULT 1
                );
                INSERT INTO topics (topic) VALUES ('general');
                INSERT INTO words (word, meaning) VALUES ('hello', 'bonjour');",
            )
            .unwrap();

        let word = |path: &str| {
            let opened = open(path).unwrap();
            db::get_random_word(&opened.conn).unwrap().unwrap()
        };
        let old = word(&path);
        assert_eq!((old.word.as_str(), old.description.as_str()), ("hello", ""));

        let opened = open(&path).unwrap();
        db::update_word(&opened.conn, old.id, "hello", "bonjour", "**hi**").unwrap();
        drop(opened);
        assert_eq!(word(&path).description, "**hi**");
    }

    #[test]
    fn opening_an_older_database_relates_its_words_to_topics() {
        let dir = TempDir::new();
        let path = path_in(&dir, "old.db");
        // The schema of 0.5.0, with a word whose topic is missing.
        Connection::open(&path)
            .unwrap()
            .execute_batch(
                "CREATE TABLE words (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    word TEXT NOT NULL,
                    meaning TEXT NOT NULL,
                    topic TEXT DEFAULT 'general',
                    description TEXT NOT NULL DEFAULT '',
                    times_shown INTEGER DEFAULT 0,
                    last_shown DATETIME,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE topics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    topic TEXT UNIQUE,
                    is_active BOOLEAN DEFAULT 1
                );
                INSERT INTO topics (topic, is_active) VALUES ('fr', 0);
                INSERT INTO words VALUES
                    (3, 'hello', 'bonjour', 'fr', '**hi**', 5, '2026-01-02', '2026-01-01'),
                    (7, 'hola', 'hello', 'lost', '', 0, NULL, '2026-01-03');",
            )
            .unwrap();

        let rows = |conn: &Connection| -> Vec<String> {
            conn.prepare(
                "SELECT id || '|' || word || '|' || meaning || '|' || topic || '|' || description
                        || '|' || times_shown || '|' || quote(last_shown) || '|' || created_at
                 FROM words ORDER BY id",
            )
            .unwrap()
            .query_map([], |r| r.get(0))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap()
        };
        let expected = [
            "3|hello|bonjour|fr|**hi**|5|'2026-01-02'|2026-01-01",
            "7|hola|hello|lost||0|NULL|2026-01-03",
        ];
        assert_eq!(rows(&open(&path).unwrap().conn), expected);

        // Opening it again changes nothing.
        let conn = open(&path).unwrap().conn;
        assert_eq!(rows(&conn), expected);

        let topics = db::get_topics(&conn).unwrap();
        let fr = topics.iter().find(|t| t.topic == "fr").unwrap();
        assert!(!fr.is_active);
        assert!(topics.iter().any(|t| t.topic == "lost"));
        db::delete_topic(&conn, fr.id).unwrap();
        assert_eq!(rows(&conn), expected[1..]);
    }

    #[test]
    fn create_never_touches_an_existing_file() {
        let dir = TempDir::new();
        let path = path_in(&dir, "taken.db");
        fs::write(&path, "mine").unwrap();

        let error = create("taken", dir_str(&dir)).err().unwrap();
        assert!(error.contains("already exists"), "{error}");
        assert_eq!(fs::read_to_string(&path).unwrap(), "mine");
    }

    #[test]
    fn open_rejects_other_files_without_changing_them() {
        let dir = TempDir::new();

        let missing = path_in(&dir, "missing.db");
        assert!(open(&missing).is_err());
        assert!(!Path::new(&missing).exists());

        let text = path_in(&dir, "text.db");
        fs::write(&text, "just some text, long enough to not look empty").unwrap();
        let empty = path_in(&dir, "empty.db");
        fs::write(&empty, "").unwrap();
        let other = path_in(&dir, "other.db");
        Connection::open(&other)
            .unwrap()
            .execute_batch("CREATE TABLE words (id INTEGER, text TEXT);")
            .unwrap();

        for path in [text, empty, other] {
            let before = fs::read(&path).unwrap();
            assert!(open(&path).is_err(), "{path}");
            assert_eq!(fs::read(&path).unwrap(), before);
        }
    }

    #[test]
    fn switching_remembers_the_database_and_failures_keep_the_open_one() {
        let dir = TempDir::new();
        let config_path = dir.path().join("settings.json");
        let mut config = ConfigStore::load(config_path.clone());
        let current = Mutex::new(None);
        let current_path = || current.lock().unwrap().as_ref().map(|d: &OpenDatabase| d.path.clone());
        let (a, b) = (path_in(&dir, "a.db"), path_in(&dir, "b.db"));

        create_and_switch(&mut config, &current, "a", dir_str(&dir)).unwrap();
        create_and_switch(&mut config, &current, "b", dir_str(&dir)).unwrap();
        assert_eq!(current_path(), Some(b.clone()));

        open_and_switch(&mut config, &current, &a).unwrap();
        assert_eq!(current_path(), Some(a.clone()));
        let saved = ConfigStore::load(config_path);
        assert_eq!(saved.get().recent_databases, [a.clone(), b]);

        assert!(open_and_switch(&mut config, &current, &path_in(&dir, "missing.db")).is_err());
        assert!(create_and_switch(&mut config, &current, "b", dir_str(&dir)).is_err());
        assert_eq!(current_path(), Some(a.clone()));

        // The choice can't be saved, so the new file must not stay behind.
        let mut broken = ConfigStore::load(dir.path().join("nowhere").join("settings.json"));
        assert!(create_and_switch(&mut broken, &current, "c", dir_str(&dir)).is_err());
        assert!(!Path::new(&path_in(&dir, "c.db")).exists());
        assert_eq!(current_path(), Some(a));
    }
}

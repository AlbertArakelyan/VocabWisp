use std::collections::HashSet;

use csv::{ReaderBuilder, StringRecord, Trim};
use rusqlite::Connection;

use crate::db;
use crate::models::ImportResult;

const DEFAULT_TOPIC: &str = "general";

/// Positions of the word, meaning, topic and description columns.
type Columns = (usize, usize, Option<usize>, Option<usize>);

/// Imports `word,meaning,topic,description` rows. A word that already exists in any topic,
/// or earlier in the same file, is skipped regardless of letter case. All rows
/// are saved in one transaction, so a failure leaves the database unchanged.
pub fn import_words(conn: &mut Connection, csv: &str) -> Result<ImportResult, String> {
    let mut reader = ReaderBuilder::new()
        .has_headers(false)
        .flexible(true)
        .delimiter(detect_delimiter(csv))
        .trim(Trim::All)
        .from_reader(csv.as_bytes());

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // Compared in Rust because SQLite only ignores case for ASCII letters.
    let mut known: HashSet<String> = db::get_all_word_names(&tx)?
        .iter()
        .map(|word| word.trim().to_lowercase())
        .collect();

    let mut result = ImportResult { added: 0, duplicates: 0, invalid: 0 };
    let mut columns: Columns = (0, 1, Some(2), Some(3));

    for (index, record) in reader.records().enumerate() {
        let record = record.map_err(|e| e.to_string())?;

        if index == 0 {
            if let Some(header) = parse_header(&record) {
                columns = header;
                continue;
            }
        }

        // Spreadsheets export empty rows as ",,".
        if record.iter().all(str::is_empty) {
            continue;
        }

        let word = record.get(columns.0).unwrap_or("");
        let meaning = record.get(columns.1).unwrap_or("");
        let topic = columns
            .2
            .and_then(|i| record.get(i))
            .filter(|topic| !topic.is_empty())
            .unwrap_or(DEFAULT_TOPIC);
        let description = columns.3.and_then(|i| record.get(i)).unwrap_or("");

        if word.is_empty() || meaning.is_empty() {
            result.invalid += 1;
        } else if !known.insert(word.to_lowercase()) {
            result.duplicates += 1;
        } else {
            db::add_word(&tx, word, meaning, topic, description)?;
            result.added += 1;
        }
    }

    tx.commit().map_err(|e| e.to_string())?;
    Ok(result)
}

/// Excel separates columns with ";" in regions that use a decimal comma.
fn detect_delimiter(csv: &str) -> u8 {
    let first_line = csv.lines().find(|l| !l.trim().is_empty()).unwrap_or("");
    if first_line.contains(';') && !first_line.contains(',') {
        b';'
    } else {
        b','
    }
}

/// Returns the column positions if the row is a header, `None` if it is data.
fn parse_header(record: &StringRecord) -> Option<Columns> {
    let position = |name: &str| record.iter().position(|f| f.eq_ignore_ascii_case(name));
    Some((
        position("word")?,
        position("meaning")?,
        position("topic"),
        position("description"),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn setup() -> Connection {
        let conn = Connection::open_in_memory().unwrap();
        db::init(&conn).unwrap();
        conn
    }

    fn rows(conn: &Connection) -> Vec<(String, String, String)> {
        conn.prepare("SELECT word, meaning, topic FROM words ORDER BY id")
            .unwrap()
            .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap()
    }

    fn row(word: &str, meaning: &str, topic: &str) -> (String, String, String) {
        (word.into(), meaning.into(), topic.into())
    }

    fn counts(result: ImportResult) -> (usize, usize, usize) {
        (result.added, result.duplicates, result.invalid)
    }

    #[test]
    fn sends_words_to_their_topics() {
        let mut conn = setup();
        let csv = "Word,Meaning,Topic\r\nhello,\"bonjour, salut\",French\r\n\r\nhola,hello,Spanish\r\n,,\r\nbye,au revoir,\r\nciao,bye\r\n";

        assert_eq!(counts(import_words(&mut conn, csv).unwrap()), (4, 0, 0));
        assert_eq!(
            rows(&conn),
            [
                row("hello", "bonjour, salut", "French"),
                row("hola", "hello", "Spanish"),
                row("bye", "au revoir", "general"),
                row("ciao", "bye", "general"),
            ]
        );
        assert_eq!(db::get_topics(&conn).unwrap().len(), 3);
    }

    #[test]
    fn skips_duplicates_ignoring_case_meaning_and_topic() {
        let mut conn = setup();
        db::add_word(&conn, "Hello", "bonjour", "general", "").unwrap();

        let csv = "hello,something else,other\nПривет,hi,ru\nпривет,hey,ru\n";
        assert_eq!(counts(import_words(&mut conn, csv).unwrap()), (1, 2, 0));
        assert_eq!(
            rows(&conn),
            [row("Hello", "bonjour", "general"), row("Привет", "hi", "ru")]
        );
        // A topic whose words were all skipped is not created.
        assert_eq!(db::get_topics(&conn).unwrap().len(), 2);
    }

    #[test]
    fn counts_rows_without_word_or_meaning_as_invalid() {
        let mut conn = setup();
        assert_eq!(
            counts(import_words(&mut conn, "a,b,c\n,b,c\na2,,c\n").unwrap()),
            (1, 0, 2)
        );
    }

    #[test]
    fn imports_descriptions_with_and_without_a_header() {
        let mut conn = setup();
        import_words(&mut conn, "word,description,meaning\na,\"- **x**\n- y\",b\n").unwrap();
        import_words(&mut conn, "c,d,general,text\ne,f\n").unwrap();

        let descriptions: Vec<String> = conn
            .prepare("SELECT description FROM words ORDER BY id")
            .unwrap()
            .query_map([], |r| r.get(0))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap();
        assert_eq!(descriptions, ["- **x**\n- y", "text", ""]);
    }

    #[test]
    fn supports_semicolons_and_reordered_headers() {
        let mut conn = setup();
        import_words(&mut conn, "topic;word;meaning\nfr;hello;bonjour\n").unwrap();
        assert_eq!(rows(&conn), [row("hello", "bonjour", "fr")]);
    }
}

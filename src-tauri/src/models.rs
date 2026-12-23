use serde::{Deserialize, Serialize};

/// Parameters for `get_words`, passed from the frontend as a single `params`
/// object (modelled like an API query so sorting/search stay server-side).
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GetWordsParams {
    pub topic_id: i64,
    pub sort_field: String,     // "word" | "meaning"
    pub sort_direction: String, // "asc" | "desc"
    pub search: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct Word {
    pub id: i64,
    pub word: String,
    pub meaning: String,
    pub topic: String,
    pub times_shown: i64,
    pub last_shown: Option<String>,
    pub created_at: String,
    /// Markdown. Empty when the word has none.
    pub description: String,
}

/// Row counts of a CSV import.
#[derive(Debug, Serialize)]
pub struct ImportResult {
    pub added: usize,
    pub duplicates: usize,
    pub invalid: usize,
}

#[derive(Debug, Serialize)]
pub struct Topic {
    pub id: i64,
    pub topic: String,
    pub is_active: bool,
}

#[derive(Debug, Serialize)]
pub struct DatabaseInfo {
    pub name: String,
    pub path: String,
}

#[derive(Debug, Serialize)]
pub struct Databases {
    pub current: Option<DatabaseInfo>,
    /// Last opened first.
    pub recent: Vec<DatabaseInfo>,
}

#[derive(Debug, Serialize)]
pub struct Settings {
    pub interval_minutes: i64,
    pub is_active: bool,
}

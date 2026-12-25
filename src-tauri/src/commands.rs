use tauri::State;

use crate::config::ConfigState;
use crate::csv_import;
use crate::databases;
use crate::db::{self, DbState};
use crate::models::{Databases, GetWordsParams, ImportResult, Settings, Topic, Word};
use crate::scheduler::NotificationScheduler;

#[tauri::command]
pub fn add_word(
    state: State<'_, DbState>,
    word: String,
    meaning: String,
    topic: String,
    description: String,
) -> Result<(), String> {
    state.with_conn(|conn| db::add_word(conn, &word, &meaning, &topic, &description))
}

#[tauri::command]
pub fn import_words(state: State<'_, DbState>, csv: String) -> Result<ImportResult, String> {
    state.with_conn(|conn| csv_import::import_words(conn, &csv))
}

#[tauri::command]
pub fn get_topics(state: State<'_, DbState>) -> Result<Vec<Topic>, String> {
    state.with_conn(|conn| db::get_topics(conn))
}

#[tauri::command]
pub fn get_words(state: State<'_, DbState>, params: GetWordsParams) -> Result<Vec<Word>, String> {
    state.with_conn(|conn| db::get_words_by_topic(conn, &params))
}

#[tauri::command]
pub fn update_word(
    state: State<'_, DbState>,
    id: i64,
    word: String,
    meaning: String,
    description: String,
) -> Result<(), String> {
    state.with_conn(|conn| db::update_word(conn, id, &word, &meaning, &description))
}

#[tauri::command]
pub fn delete_word(state: State<'_, DbState>, id: i64) -> Result<(), String> {
    state.with_conn(|conn| db::delete_word(conn, id))
}

#[tauri::command]
pub fn toggle_topic(state: State<'_, DbState>, topic: String) -> Result<bool, String> {
    state.with_conn(|conn| db::toggle_topic(conn, &topic))
}

#[tauri::command]
pub fn rename_topic(state: State<'_, DbState>, id: i64, topic: String) -> Result<(), String> {
    state.with_conn(|conn| db::rename_topic(conn, id, &topic))
}

#[tauri::command]
pub fn delete_topic(state: State<'_, DbState>, id: i64) -> Result<(), String> {
    state.with_conn(|conn| db::delete_topic(conn, id))
}

#[tauri::command]
pub fn get_databases(
    config: State<'_, ConfigState>,
    state: State<'_, DbState>,
) -> Result<Databases, String> {
    // Everything that needs both locks takes the config first.
    let config = config.0.lock().map_err(|e| e.to_string())?;
    let current = state.0.lock().map_err(|e| e.to_string())?;

    Ok(Databases {
        current: current.as_ref().map(|database| databases::info(&database.path)),
        recent: config
            .get()
            .recent_databases
            .iter()
            .map(|path| databases::info(path))
            .collect(),
    })
}

// Creating and opening run off the main thread, since the file may be on a slow
// or network drive.

#[tauri::command(async)]
pub fn create_database(
    config: State<'_, ConfigState>,
    state: State<'_, DbState>,
    name: String,
    directory: String,
) -> Result<(), String> {
    let mut config = config.0.lock().map_err(|e| e.to_string())?;
    databases::create_and_switch(&mut config, &state.0, &name, &directory)
}

#[tauri::command(async)]
pub fn open_database(
    config: State<'_, ConfigState>,
    state: State<'_, DbState>,
    path: String,
) -> Result<(), String> {
    let mut config = config.0.lock().map_err(|e| e.to_string())?;
    databases::open_and_switch(&mut config, &state.0, &path)
}

#[tauri::command]
pub fn get_settings(config: State<'_, ConfigState>) -> Result<Settings, String> {
    let config = config.0.lock().map_err(|e| e.to_string())?;
    Ok(Settings {
        interval_minutes: config.get().interval_minutes,
        is_active: config.get().is_active,
    })
}

#[tauri::command]
pub fn update_settings(
    config: State<'_, ConfigState>,
    scheduler: State<'_, NotificationScheduler>,
    interval_minutes: i64,
    is_active: bool,
) -> Result<(), String> {
    let mut config = config.0.lock().map_err(|e| e.to_string())?;
    config.update(|c| {
        c.interval_minutes = interval_minutes;
        c.is_active = is_active;
    })?;
    scheduler.notify_settings_changed();
    Ok(())
}

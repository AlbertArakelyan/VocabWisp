use tauri::State;

use crate::csv_import;
use crate::db::{self, DbState};
use crate::models::{GetWordsParams, ImportResult, Settings, Topic, Word};
use crate::scheduler::NotificationScheduler;

#[tauri::command]
pub fn add_word(
    state: State<'_, DbState>,
    word: String,
    meaning: String,
    topic: String,
) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::add_word(&conn, &word, &meaning, &topic)
}

#[tauri::command]
pub fn import_words(state: State<'_, DbState>, csv: String) -> Result<ImportResult, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    csv_import::import_words(&mut conn, &csv)
}

#[tauri::command]
pub fn get_topics(state: State<'_, DbState>) -> Result<Vec<Topic>, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::get_topics(&conn)
}

#[tauri::command]
pub fn get_words(state: State<'_, DbState>, params: GetWordsParams) -> Result<Vec<Word>, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::get_words_by_topic(&conn, &params)
}

#[tauri::command]
pub fn update_word(
    state: State<'_, DbState>,
    id: i64,
    word: String,
    meaning: String,
) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::update_word(&conn, id, &word, &meaning)
}

#[tauri::command]
pub fn delete_word(state: State<'_, DbState>, id: i64) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::delete_word(&conn, id)
}

#[tauri::command]
pub fn toggle_topic(
    state: State<'_, DbState>,
    topic: String,
) -> Result<bool, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::toggle_topic(&conn, &topic)
}

#[tauri::command]
pub fn get_settings(state: State<'_, DbState>) -> Result<Settings, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::get_settings(&conn)
}

#[tauri::command]
pub fn update_settings(
    state: State<'_, DbState>,
    scheduler: State<'_, NotificationScheduler>,
    interval_minutes: i64,
    is_active: bool,
) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    db::update_settings(&conn, interval_minutes, is_active)?;
    scheduler.notify_settings_changed();
    Ok(())
}

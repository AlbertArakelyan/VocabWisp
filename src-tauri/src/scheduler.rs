use std::sync::mpsc::{self, RecvTimeoutError, Sender};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

use rusqlite::Connection;
use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

use crate::db;

pub struct NotificationScheduler {
    wake_tx: Sender<()>,
}

impl NotificationScheduler {
    pub fn new(app_handle: AppHandle, db_conn: Arc<Mutex<Connection>>) -> Self {
        let (wake_tx, wake_rx) = mpsc::channel::<()>();

        thread::spawn(move || {
            loop {
                let (interval_minutes, is_active) = {
                    let conn = db_conn.lock().unwrap();
                    match db::get_settings(&conn) {
                        Ok(settings) => (settings.interval_minutes, settings.is_active),
                        Err(_) => (60, true),
                    }
                };

                if !is_active {
                    // Block until woken by settings change
                    match wake_rx.recv() {
                        Ok(()) => continue,
                        Err(_) => break,
                    }
                }

                let sleep_duration = Duration::from_secs(interval_minutes as u64 * 60);

                match wake_rx.recv_timeout(sleep_duration) {
                    Ok(()) => continue, // Settings changed, re-read
                    Err(RecvTimeoutError::Timeout) => {
                        // Timer expired, send notification
                    }
                    Err(RecvTimeoutError::Disconnected) => break,
                }

                let word_opt = {
                    let conn = db_conn.lock().unwrap();
                    db::get_random_word(&conn).ok().flatten()
                };

                if let Some(word) = word_opt {
                    {
                        let conn = db_conn.lock().unwrap();
                        let _ = db::update_word_shown(&conn, word.id);
                    }

                    let body = format!("{}\n[{}]", word.meaning, word.topic);

                    let _ = app_handle
                        .notification()
                        .builder()
                        .title(&word.word)
                        .body(&body)
                        .show();
                }
            }
        });

        NotificationScheduler { wake_tx }
    }

    pub fn notify_settings_changed(&self) {
        let _ = self.wake_tx.send(());
    }
}

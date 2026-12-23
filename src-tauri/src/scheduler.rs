use std::sync::mpsc::{self, RecvTimeoutError, Sender};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

use crate::config::ConfigStore;
use crate::db::{self, DbState};

pub struct NotificationScheduler {
    wake_tx: Sender<()>,
}

impl NotificationScheduler {
    pub fn new(app_handle: AppHandle, config: Arc<Mutex<ConfigStore>>, db: DbState) -> Self {
        let (wake_tx, wake_rx) = mpsc::channel::<()>();

        thread::spawn(move || {
            loop {
                let (interval_minutes, is_active) = {
                    let config = config.lock().unwrap();
                    // The file can be edited by hand, so keep the value usable.
                    let interval = config.get().interval_minutes.clamp(1, 1440);
                    (interval, config.get().is_active)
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

                // One lock for both steps, so that switching databases can't
                // happen in between. Without an open database there is no word.
                let word_opt = db
                    .with_conn(|conn| {
                        let word = db::get_random_word(conn)?;
                        if let Some(word) = &word {
                            let _ = db::update_word_shown(conn, word.id);
                        }
                        Ok(word)
                    })
                    .ok()
                    .flatten();

                if let Some(word) = word_opt {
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

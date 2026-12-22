mod commands;
mod csv_import;
mod db;
mod models;
mod scheduler;
mod tray;

use db::DbState;
use rusqlite::Connection;
use scheduler::NotificationScheduler;
use std::sync::{Arc, Mutex};
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[allow(unused_mut)]
    let mut builder = tauri::Builder::default();

    // Must be registered before any other plugin. A second launch is handed to
    // the running instance instead of starting a new process, which would add
    // another tray icon and duplicate notifications.
    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            tray::show_main_window(app);
        }));
    }

    builder
        .plugin(tauri_plugin_notification::init())
        .on_window_event(|window, event| {
            // Closing the main window minimizes the app to the tray instead of
            // quitting; "Quit" in the tray menu is the real exit.
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .setup(|app| {
            tray::init(app.handle())?;

            let data_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&data_dir)?;

            let db_path = data_dir.join("vocabwisp.db");
            let conn = Connection::open(&db_path)
                .map_err(|e| Box::new(e) as Box<dyn std::error::Error>)?;

            db::init(&conn).map_err(|e| Box::<dyn std::error::Error>::from(e))?;

            let db_arc = Arc::new(Mutex::new(conn));
            app.manage(DbState(db_arc.clone()));

            let scheduler = NotificationScheduler::new(app.handle().clone(), db_arc);
            app.manage(scheduler);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::add_word,
            commands::import_words,
            commands::get_words,
            commands::update_word,
            commands::delete_word,
            commands::get_topics,
            commands::toggle_topic,
            commands::get_settings,
            commands::update_settings,
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|_app, _event| {
            // On macOS the app keeps its Dock icon after the window is closed to
            // the tray; without this, clicking that icon does nothing.
            #[cfg(target_os = "macos")]
            if let tauri::RunEvent::Reopen { .. } = _event {
                tray::show_main_window(_app);
            }
        });
}

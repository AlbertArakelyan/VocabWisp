use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

use serde::{Deserialize, Serialize};

const MAX_RECENT_DATABASES: usize = 10;

pub struct ConfigState(pub Arc<Mutex<ConfigStore>>);

/// App settings, shared by all databases.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct AppConfig {
    pub interval_minutes: i64,
    pub is_active: bool,
    /// Paths, last opened first. The first one is reopened at launch.
    pub recent_databases: Vec<String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        AppConfig {
            interval_minutes: 60,
            is_active: false,
            recent_databases: Vec::new(),
        }
    }
}

impl AppConfig {
    pub fn add_recent_database(&mut self, path: &str) {
        self.recent_databases.retain(|p| p != path);
        self.recent_databases.insert(0, path.to_string());
        self.recent_databases.truncate(MAX_RECENT_DATABASES);
    }
}

/// The settings together with the JSON file they are saved in.
pub struct ConfigStore {
    path: PathBuf,
    config: AppConfig,
}

impl ConfigStore {
    /// A missing or unreadable file gives the default settings.
    pub fn load(path: PathBuf) -> Self {
        let config = fs::read_to_string(&path)
            .ok()
            .and_then(|json| serde_json::from_str(&json).ok())
            .unwrap_or_default();

        ConfigStore { path, config }
    }

    pub fn get(&self) -> &AppConfig {
        &self.config
    }

    /// Changes the settings and saves them. If saving fails, nothing changes.
    pub fn update(&mut self, change: impl FnOnce(&mut AppConfig)) -> Result<(), String> {
        let mut config = self.config.clone();
        change(&mut config);
        save(&self.path, &config)?;
        self.config = config;
        Ok(())
    }
}

/// Goes through a temporary file, so a crash can't leave a half-written one.
fn save(path: &Path, config: &AppConfig) -> Result<(), String> {
    let json = serde_json::to_string_pretty(config).map_err(|e| e.to_string())?;
    let temp_path = path.with_extension("json.tmp");
    fs::write(&temp_path, json)
        .and_then(|()| fs::rename(&temp_path, path))
        .map_err(|e| format!("Couldn't save the settings: {e}"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::test_utils::TempDir;

    #[test]
    fn saves_and_loads_settings() {
        let dir = TempDir::new();
        let path = dir.path().join("settings.json");

        let mut store = ConfigStore::load(path.clone());
        assert_eq!(store.get(), &AppConfig::default());

        for interval in [15, 30] {
            store
                .update(|c| {
                    c.interval_minutes = interval;
                    c.is_active = true;
                    c.add_recent_database("a.db");
                })
                .unwrap();
        }

        let loaded = ConfigStore::load(path);
        assert_eq!(loaded.get(), store.get());
        assert_eq!(loaded.get().interval_minutes, 30);
    }

    #[test]
    fn unreadable_file_gives_defaults_and_can_be_saved_over() {
        let dir = TempDir::new();
        let path = dir.path().join("settings.json");
        fs::write(&path, "{ not json").unwrap();

        let mut store = ConfigStore::load(path.clone());
        assert_eq!(store.get(), &AppConfig::default());

        store.update(|c| c.is_active = true).unwrap();
        assert!(ConfigStore::load(path).get().is_active);
    }

    #[test]
    fn failed_save_keeps_the_old_settings() {
        let dir = TempDir::new();
        let mut store = ConfigStore::load(dir.path().join("missing").join("settings.json"));

        assert!(store.update(|c| c.is_active = true).is_err());
        assert!(!store.get().is_active);
    }

    #[test]
    fn recent_databases_are_unique_newest_first_and_limited() {
        let mut config = AppConfig::default();
        for path in ["a", "b", "a"] {
            config.add_recent_database(path);
        }
        assert_eq!(config.recent_databases, ["a", "b"]);

        for i in 0..20 {
            config.add_recent_database(&i.to_string());
        }
        assert_eq!(config.recent_databases.len(), MAX_RECENT_DATABASES);
        assert_eq!(config.recent_databases[0], "19");
    }
}

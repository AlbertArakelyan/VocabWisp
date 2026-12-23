import { useState, useEffect, FormEvent } from "react";
import { getSettings, updateSettings } from "../services/settings/settingsService";
import { BoxedList, Row } from "../components/UI/BoxedList";
import { Button } from "../components/UI/Button";
import { Input } from "../components/UI/Input";
import { Spinner } from "../components/UI/Spinner";
import { Toggle } from "../components/UI/Toggle";
import { getTheme, setTheme } from "../lib/theme";
import { showToast } from "../lib/toast";
import { APP_VERSION } from "../constants/app";

const SettingsPage = () => {
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isDark, setIsDark] = useState(() => getTheme() === "dark");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const settings = await getSettings();
        setIntervalMinutes(settings.interval_minutes);
        setIsActive(settings.is_active);
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDarkChange = (dark: boolean) => {
    setTheme(dark ? "dark" : "light");
    setIsDark(dark);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      await updateSettings(intervalMinutes, isActive);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      showToast("Failed to save settings");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-title-2">Settings</h1>

      <form onSubmit={handleSubmit}>
        <h2 className="mb-3 text-title-4">Notifications</h2>
        <BoxedList>
          <Row
            title="Receive vocabulary pings"
            suffix={
              <Toggle
                label="Receive vocabulary pings"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            }
          />
          <Row
            title="Notification interval (minutes)"
            subtitle="Between 1 and 1440 minutes (24 hours)"
            suffix={
              <Input
                type="number"
                aria-label="Notification interval (minutes)"
                className="w-24"
                min={1}
                max={1440}
                value={intervalMinutes}
                onChange={(e) => setIntervalMinutes(Number(e.target.value))}
              />
            }
          />
        </BoxedList>
        <div className="mt-4 flex items-center gap-4">
          <Button type="submit" variant="accent">
            Save Settings
          </Button>
          {saved && <span className="font-bold text-success-fg">Saved!</span>}
        </div>
      </form>

      <section>
        <h2 className="mb-3 text-title-4">Appearance</h2>
        <BoxedList>
          <Row
            title="Dark mode"
            suffix={
              <Toggle label="Dark mode" checked={isDark} onCheckedChange={handleDarkChange} />
            }
          />
        </BoxedList>
      </section>

      <p className="text-caption text-fg-dim">{APP_VERSION}</p>
    </div>
  );
};

export default SettingsPage;

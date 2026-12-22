import { useState, useEffect, FormEvent } from "react";
import { toast } from "react-toastify";
import { getSettings, updateSettings } from "../services/settings/settingsService";
import Button from "../components/UI/Button/Button";
import Input from "../components/UI/Input/Input";
import Toggle from "../components/UI/Toggle/Toggle";
import { APP_VERSION } from "../constants/app";

const SettingsPage = () => {
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [isActive, setIsActive] = useState(false);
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      await updateSettings(intervalMinutes, isActive);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      toast.error("Failed to save settings");
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card bg-base-200 shadow-sm">
        <div className="card-body">
          <h2 className="card-title">Notification Settings</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Input
                type="number"
                label="Notification Interval (minutes)"
                className="w-full"
                min={1}
                max={1440}
                value={intervalMinutes}
                onChange={(e) => setIntervalMinutes(Number(e.target.value))}
              />
              <p className="label">Between 1 and 1440 minutes (24 hours)</p>
            </div>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Notifications</legend>
              <Toggle
                label="Receive vocabulary pings"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
            </fieldset>

            <div className="flex items-center gap-4">
              <Button type="submit">Save Settings</Button>
              {saved && <span className="text-success-content font-medium">Saved!</span>}
            </div>
          </form>
        </div>
      </div>

      <p className="text-left text-xs text-base-content/60 mt-4">{APP_VERSION}</p>
    </div>
  );
};

export default SettingsPage;

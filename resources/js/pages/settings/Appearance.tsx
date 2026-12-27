import type { User } from '../../types/user';
import { SettingsLayout } from '../../layouts/SettingsLayout';
import { Appearance, PersonalColors } from '../../components/ui/ThemeControls';

export default function AppearanceSettings({ user }: { user: User }) {
    return (
        <SettingsLayout user={user} heading="Appearance">
            <div className="max-w-xl">
                <p className="mt-1 muted">Choose a theme for this browser.</p>
                <Appearance />
                <PersonalColors />
            </div>
        </SettingsLayout>
    );
}

import type { User } from '../layouts/AppLayout';
import { SettingsLayout } from '../layouts/SettingsLayout';
import { Appearance } from '../layouts/Theme';

export default function AppearanceSettings({ user }: { user: User }) {
    return (
        <SettingsLayout user={user} heading="Appearance">
            <div className="max-w-xs">
                <p className="mt-1 text-neutral-600 dark:text-neutral-400">Choose a theme for this browser.</p>
                <Appearance />
            </div>
        </SettingsLayout>
    );
}

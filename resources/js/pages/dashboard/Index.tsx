import { QuickLinks } from '../../features/dashboard/QuickLinks';
import { WelcomeBanner } from '../../features/dashboard/WelcomeBanner';
import { AppLayout } from '../../layouts/AppLayout';
import { type User } from '../../types/user';
export default function Dashboard({ user }: { user: User }) {
    return (
        <AppLayout title="Dashboard" user={user}>
            <WelcomeBanner />
            <h2 className="mt-7 mb-3 text-lg font-semibold">Welcome, {user.name}</h2>
            <QuickLinks />
        </AppLayout>
    );
}

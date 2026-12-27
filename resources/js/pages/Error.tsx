import { Theme } from '../providers/ThemeProvider';
import { Card } from '../components/ui/Surface';
interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <Theme>
            <main className="auth-shell flex min-h-dvh items-center justify-center p-6">
                <Card className="flex max-w-lg items-center gap-4 p-6">
                    <h1 className="section-title border-r border-[var(--line)] pr-4">{error.status}</h1>
                    <p className="muted break-words">{error.message}</p>
                </Card>
            </main>
        </Theme>
    );
}

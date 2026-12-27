import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

import { installAlerts } from './lib/alerts';

if (typeof window !== 'undefined') installAlerts();

void createInertiaApp({
    serverHead: true,
    progress: {
        color: 'var(--tone, #737373)',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}

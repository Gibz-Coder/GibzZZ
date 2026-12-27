import { Button } from './Button';
import type { ReactNode } from 'react';
export function Submit({ processing, children }: { processing: boolean; children: ReactNode }) {
    return (
        <Button type="submit" disabled={processing} size="large">
            {children}
        </Button>
    );
}

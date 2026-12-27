import { usePage } from '@inertiajs/react';
import type { Brand, Access } from '../types/platform';
export function usePlatform() {
    const { brand, access } = usePage<{ brand: Brand; access: Access }>().props;
    return { brand, access, admin: Object.values(access).some(Boolean) };
}

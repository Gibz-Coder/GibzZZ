import type { User } from '../../types/user';
export type Member = User & {
    id: number;
    role: string;
    active: boolean;
    pending_approval: boolean;
    reset_requested_at: string | null;
};
export type Role = { name: string; branding: boolean; directory: boolean; resets: boolean };

import type { ReactNode } from 'react';
export function DataTable({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="table-scroll overflow-x-auto">
            <table className="data-table" aria-label={label}>
                {children}
            </table>
        </div>
    );
}

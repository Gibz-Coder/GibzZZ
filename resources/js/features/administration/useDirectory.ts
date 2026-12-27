import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { Member } from './types';

type Results = { members: Member[]; total: number; pages: number };

export function useDirectory(reset: boolean) {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Results>();
    const [failed, setFailed] = useState(false);
    const [revision, setRevision] = useState(0);
    const [search, setSearch] = useState('');
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(query.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [query]);
    useEffect(() => router.on('success', () => setRevision((n) => n + 1)), []);
    useEffect(() => {
        const controller = new AbortController();
        const params = new URLSearchParams({ page: String(page), search });
        const view = reset ? 'resets' : 'users';
        setFailed(false);
        setData(undefined);
        async function load() {
            try {
                const response = await fetch('/administration/directory/' + view + '?' + params, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error();
                const result: Results = await response.json();
                if (controller.signal.aborted) return;
                const last = result.pages;
                if (page > last) setPage(last);
                else setData(result);
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }
        void load();
        return () => controller.abort();
    }, [page, search, reset, revision]);
    return { query, setQuery, page, setPage, data, failed, reload: () => setRevision((n) => n + 1) };
}

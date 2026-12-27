import { useEffect, useState } from 'react';
export function useEmployeeLookup(mode: 'register' | 'forgot-password') {
    const [id, setId] = useState('');
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');
    useEffect(() => {
        if (!/^[0-9]{8}$/.test(id)) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch('/' + mode + '/employees/' + id, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });
                if (controller.signal.aborted) return;
                if (mode === 'forgot-password' && response.status === 422) {
                    setMessage('No active account found. Contact your administrator.');
                    return;
                }
                if (!response.ok) throw new Error();
                const employee = await response.json();
                if (!controller.signal.aborted) {
                    if (mode === 'forgot-password') setName(employee.name);
                    else if (employee.status === 'registered') {
                        setMessage('This employee ID is already registered.');
                    } else if (employee.status === 'available') {
                        setName(employee.employee_name);
                    } else {
                        setMessage('This employee ID is unavailable. Contact the program administrator.');
                    }
                }
            } catch {
                if (!controller.signal.aborted) setMessage('Lookup unavailable. Check the ID or try again shortly.');
            }
        }, 250);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [id, mode]);

    function changeId(value: string) {
        const next = value.trim();
        if (next === id) return;
        setId(next);
        setName('');
        setMessage(/[^0-9]/.test(next) ? 'Use eight digits.' : '');
    }
    return { id, name, message, changeId };
}

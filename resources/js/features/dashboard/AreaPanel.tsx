import { ArrowRight, X } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button';
import { Card, Modal } from '../../components/ui/Surface';
import { DataTable } from '../../components/tables/DataTable';
import { type Area, hour } from './operations';
import { Breakdown, Trend } from './Charts';

function Metrics({ area }: { area: Area }) {
    return (
        <dl className="metrics grid grid-cols-4 gap-1.5">
            {area.metrics.map(([label, value, Icon, color]) => (
                <div key={label} data-series={color}>
                    <dt className="flex items-center gap-1">
                        <Icon size={12} />
                        {label}
                    </dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function AreaPanel({ area, select }: { area: Area; select: (area: Area) => void }) {
    return (
        <Card className="area-panel" data-series={area.color} style={{ gridArea: area.name }}>
            <header className="flex items-center justify-between">
                <h2>
                    <area.icon size={18} />
                    {area.name}
                </h2>
                <button
                    className="details-link"
                    type="button"
                    aria-label={area.name + ' details'}
                    aria-haspopup="dialog"
                    onClick={() => select(area)}
                >
                    View details <ArrowRight size={12} />
                </button>
            </header>
            <Metrics area={area} />
            <div className="charts">
                {area.breakdown && <Breakdown breakdown={area.breakdown} />}
                <Trend area={area} />
            </div>
            {area.summary && (
                <dl className="summary grid grid-cols-3">
                    {area.summary.map(([label, value, Icon, color]) => (
                        <div key={label} data-series={color} className="grid grid-cols-[auto_1fr] items-center gap-x-2">
                            <Icon size={17} className="row-span-2" />
                            <dt>{label}</dt>
                            <dd className="font-bold">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </Card>
    );
}

export function AreaDetails({ area, close }: { area: Area; close: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const node = dialog.current!;
        node.showModal();
    }, []);
    return (
        <Modal
            ref={dialog}
            aria-labelledby="area-title"
            onClose={close}
            className="area-details"
            data-series={area.color}
        >
            <div className="panel-head">
                <div>
                    <h2 id="area-title">
                        <area.icon size={18} />
                        {area.name} details
                    </h2>
                    <p>
                        Sample data ·{' '}
                        {area.target ? 'Hourly output and target in thousands of pieces' : 'Readings every three hours'}
                    </p>
                </div>
                <Button
                    variant="secondary"
                    className="icon-button"
                    aria-label="Close"
                    onClick={() => dialog.current?.close()}
                >
                    <X size={16} />
                </Button>
            </div>
            <div className="grid gap-4 p-4">
                <Metrics area={area} />
                <DataTable label={area.trend}>
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>{area.measure}</th>
                            {area.target && (
                                <>
                                    <th>Target</th>
                                    <th>Attainment</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {area.values.map((value, i) => (
                            <tr key={hour(area, i)}>
                                <td>{hour(area, i)}</td>
                                <td>
                                    {value}
                                    {area.target ? 'k' : '%'}
                                </td>
                                {area.target && (
                                    <>
                                        <td>{area.target[i]}k</td>
                                        <td>{((value / area.target[i]) * 100).toFixed(1)}%</td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </DataTable>
            </div>
        </Modal>
    );
}

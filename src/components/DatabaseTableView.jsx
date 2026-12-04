import { useEffect, useMemo, useState } from 'react';
import { fetchColumns, fetchTableRows, fetchTables } from '../services/backendApi';

export default function DatabaseTableView({ title, subtitle, preferredTables = [] }) {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setLoading(true);
      setError('');
      try {
        const available = await fetchTables();
        if (!active) return;
        setTables(available);

        const preferred = preferredTables.find((name) => available.includes(name));
        const defaultTable = preferred || available[0] || '';
        setSelectedTable(defaultTable);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load tables');
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [preferredTables]);

  useEffect(() => {
    if (!selectedTable) return;
    let active = true;

    async function loadTable() {
      setLoading(true);
      setError('');
      try {
        const [cols, tableData] = await Promise.all([
          fetchColumns(selectedTable),
          fetchTableRows(selectedTable, { limit: 100 }),
        ]);
        if (!active) return;
        setColumns(cols);
        setRows(tableData.rows || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load table data');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTable();

    return () => {
      active = false;
    };
  }, [selectedTable]);

  const visibleColumns = useMemo(() => columns.map((column) => column.column_name), [columns]);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1 style={{ marginBottom: 4 }}>{title}</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>{subtitle}</p>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label htmlFor="table-picker">Table:</label>
        <select
          id="table-picker"
          value={selectedTable}
          onChange={(event) => setSelectedTable(event.target.value)}
          style={{ minWidth: 240 }}
        >
          {tables.map((table) => (
            <option key={table} value={table}>
              {table}
            </option>
          ))}
        </select>
        <span style={{ opacity: 0.7 }}>{rows.length} records loaded</span>
      </div>

      {loading && <p>Loading database data…</p>}
      {error && <p style={{ color: '#ff6666' }}>{error}</p>}

      {!loading && !error && !selectedTable && (
        <p>No tables found in the public schema. Add tables and refresh.</p>
      )}

      {!loading && !error && selectedTable && (
        <div style={{ overflowX: 'auto', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {visibleColumns.map((name) => (
                  <th
                    key={name}
                    style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(visibleColumns.length, 1)} style={{ padding: 12, opacity: 0.75 }}>
                    No rows found in {selectedTable}.
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id || index}>
                    {visibleColumns.map((column) => (
                      <td key={column} style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        {typeof row[column] === 'object' && row[column] !== null
                          ? JSON.stringify(row[column])
                          : String(row[column] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

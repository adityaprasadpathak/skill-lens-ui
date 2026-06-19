import React from 'react';

export interface AppDataGridColumn {
  field: string;
  headerName: string;
  width?: number | string;
  flex?: number;
  minWidth?: number;
  renderCell?: (params: { row: any; value: any; field: string }) => React.ReactNode;
  valueFormatter?: (value: any, row?: any) => React.ReactNode;
}

interface AppDataGridProps {
  columns: AppDataGridColumn[];
  rows: any[];
  height?: number | string;
  title?: string;
  getRowId?: (row: any) => string | number;
}

export const AppDataGrid: React.FC<AppDataGridProps> = ({ 
  columns, 
  rows,
  height, 
  title,
  getRowId
}) => {
  return (
    <div className="w-full flex flex-col">
      {title && (
        <h3 className="text-lg font-bold text-slate-900 mb-4">{title}</h3>
      )}
      <div 
        className="w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col"
        style={{ height: height || 'auto', maxHeight: '100%' }}
      >
        <div className="overflow-x-auto flex-grow">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {columns.map((col, idx) => (
                  <th 
                    key={col.field || idx} 
                    className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider sticky top-0 bg-slate-50 z-10"
                    style={{ 
                      width: col.width, 
                      minWidth: col.minWidth, 
                      flex: col.flex 
                    }}
                  >
                    {col.headerName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-8 text-center text-slate-500">
                    No data available
                  </td>
                </tr>
              ) : (
                rows.map((row, rowIdx) => {
                  const id = getRowId ? getRowId(row) : (row.id || rowIdx);
                  return (
                    <tr key={id} className="hover:bg-slate-50/80 transition-colors group">
                      {columns.map((col, colIdx) => {
                        const value = row[col.field];
                        
                        let displayValue: React.ReactNode = value;
                        if (col.renderCell) {
                          displayValue = col.renderCell({ row, value, field: col.field });
                        } else if (col.valueFormatter) {
                          displayValue = col.valueFormatter(value, row);
                        }

                        return (
                          <td 
                            key={col.field || colIdx} 
                            className="py-3 px-4 text-sm text-slate-700"
                            style={{ 
                              width: col.width, 
                              minWidth: col.minWidth 
                            }}
                          >
                            {displayValue}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

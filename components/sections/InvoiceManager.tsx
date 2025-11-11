import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { analyzeInvoice } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import { Button } from '../common/Button';
import { useAppContext } from '../../contexts/AppContext';

const InvoiceManager: React.FC = () => {
  const { invoices, setInvoices } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsLoading(true);
    setError(null);
    try {
      for (const file of acceptedFiles) {
        const result = await analyzeInvoice(file);
        setInvoices(prev => [...prev, {
          id: `inv-${Date.now()}`,
          fileName: file.name,
          ...result
        }]);
      }
    } catch (e) {
      setError('Error al analizar la factura. Por favor, inténtalo de nuevo.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [setInvoices]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.png'],
      'application/pdf': [],
      'application/msword': [],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [],
      'application/vnd.ms-excel': [],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [],
    },
  });

  const chartData = invoices.reduce((acc, inv) => {
    const existing = acc.find(item => item.name === inv.provider);
    if (existing) {
      existing.total += inv.totalAmount;
    } else {
      acc.push({ name: inv.provider, total: inv.totalAmount });
    }
    return acc;
  }, [] as { name: string, total: number }[]);

  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Gestión de Facturas</h1>
      
      <div {...getRootProps()} className={`p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
        <input {...getInputProps()} />
        {isLoading ? <div className="flex justify-center"><Spinner /></div> : 
        isDragActive ?
          <p className="text-blue-600">Suelta los archivos aquí...</p> :
          <p className="text-gray-500">Arrastra y suelta algunas facturas aquí, o haz clic para seleccionar archivos</p>
        }
      </div>

      {error && <p className="text-red-500 text-center">{error}</p>}

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Panel de Análisis</h2>
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#1f2937" name="Total Gastado" />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-700">Facturas Procesadas</h2>
            <Button variant="secondary" onClick={() => alert('La funcionalidad de exportar es simulada.')}>Exportar CSV</Button>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Nombre de Archivo</th>
                        <th scope="col" className="px-6 py-3">Proveedor</th>
                        <th scope="col" className="px-6 py-3">Fecha</th>
                        <th scope="col" className="px-6 py-3">Importe Total</th>
                        <th scope="col" className="px-6 py-3">Impuestos</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map((inv) => (
                        <tr key={inv.id} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{inv.fileName}</td>
                            <td className="px-6 py-4">{inv.provider}</td>
                            <td className="px-6 py-4">{inv.date}</td>
                            <td className="px-6 py-4">€{inv.totalAmount.toFixed(2)}</td>
                            <td className="px-6 py-4">€{inv.taxes.toFixed(2)}</td>
                        </tr>
                    ))}
                    {invoices.length === 0 && (
                        <tr>
                            <td colSpan={5} className="text-center py-8 text-gray-500">Aún no se han procesado facturas.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceManager;
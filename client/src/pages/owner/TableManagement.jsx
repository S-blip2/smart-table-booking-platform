import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  Grid,
  Plus,
  Edit2,
  Trash2,
  Users,
  CheckCircle2,
  XCircle,
  X,
  Store,
  AlertCircle
} from 'lucide-react';

export default function TableManagement() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState('');
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tablesLoading, setTablesLoading] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [locationType, setLocationType] = useState('indoor');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadRestaurants() {
      try {
        const res = await api.get('/restaurants/owner/my');
        if (res.data.success && res.data.data.length > 0) {
          setRestaurants(res.data.data);
          setSelectedRestId(res.data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load restaurants', err);
      } finally {
        setLoading(false);
      }
    }
    loadRestaurants();
  }, []);

  const fetchTables = async () => {
    if (!selectedRestId) return;
    setTablesLoading(true);
    try {
      const res = await api.get(`/tables/restaurant/${selectedRestId}`);
      if (res.data.success) {
        setTables(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load tables', err);
    } finally {
      setTablesLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, [selectedRestId]);

  const openAddModal = () => {
    setEditingTable(null);
    setTableNumber('');
    setCapacity('4');
    setLocationType('indoor');
    setIsActive(true);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTable(t);
    setTableNumber(t.tableNumber);
    setCapacity(t.capacity.toString());
    setLocationType(t.locationType || 'indoor');
    setIsActive(t.isActive !== false);
    setError('');
    setIsModalOpen(true);
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Are you sure you want to remove this table?')) return;
    try {
      await api.delete(`/tables/${tableId}`);
      fetchTables();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete table');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (editingTable) {
        await api.put(`/tables/${editingTable._id}`, {
          tableNumber,
          capacity: Number(capacity),
          locationType,
          isActive
        });
      } else {
        await api.post('/tables', {
          restaurantId: selectedRestId,
          tableNumber,
          capacity: Number(capacity),
          locationType,
          isActive
        });
      }
      setIsModalOpen(false);
      fetchTables();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save table');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-eggplant-600 bg-beige-200/70 px-3 py-1 rounded-full border border-beige-300/60">
            Floor Plan & Inventory
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-eggplant-950 tracking-tight mt-2">
            Table Inventory & Capacity
          </h1>
          <p className="text-sm text-eggplant-700/80 mt-1">
            Configure seating arrangements, table capacities, and active availability
          </p>
        </div>

        <button
          onClick={openAddModal}
          disabled={!selectedRestId}
          className="px-5 py-2.5 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white font-semibold text-xs tracking-wide shadow-sm shadow-eggplant-800/20 flex items-center space-x-2 transition-all self-start sm:self-auto disabled:opacity-50 hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Table</span>
        </button>
      </div>

      {/* Restaurant Selector Bar */}
      {restaurants.length > 0 && (
        <div className="bg-white/95 p-4 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex items-center space-x-3">
          <Store className="w-5 h-5 text-eggplant-800 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-eggplant-600">
            Active Restaurant:
          </span>
          <select
            value={selectedRestId}
            onChange={(e) => setSelectedRestId(e.target.value)}
            className="flex-1 sm:max-w-xs px-3.5 py-1.5 rounded-xl border border-beige-300 text-sm font-semibold text-eggplant-950 bg-beige-50/40 focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700"
          >
            {restaurants.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} ({r.city})
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white/80 rounded-2xl border border-beige-200/80 animate-pulse" />
          ))}
        </div>
      ) : tablesLoading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-eggplant-800 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tables.length === 0 ? (
        <div className="bg-white/95 rounded-2xl border border-beige-200/80 p-12 text-center space-y-4 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.06)]">
          <div className="w-14 h-14 rounded-full bg-beige-100 text-eggplant-800 border border-beige-200 flex items-center justify-center mx-auto">
            <Grid className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-serif font-bold text-eggplant-950">No Tables Configured</h3>
          <p className="text-sm text-eggplant-700/70 max-w-sm mx-auto">
            Add tables with specific seating capacities so patrons can view real-time availability.
          </p>
          <button
            onClick={openAddModal}
            className="px-5 py-2.5 bg-eggplant-800 text-white text-xs font-semibold rounded-xl hover:bg-eggplant-900 shadow-sm transition-all"
          >
            Add Table
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {tables.map((t) => (
            <div
              key={t._id}
              className="bg-white/95 p-5 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex flex-col justify-between hover:border-eggplant-300 hover:shadow-[0_8px_30px_-6px_rgba(97,64,81,0.08)] transition-all"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-eggplant-950 text-base">{t.tableNumber}</h3>
                    <span className="text-[11px] text-eggplant-600 capitalize">
                      {t.locationType} seating
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      t.isActive
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-beige-100 text-eggplant-600 border-beige-200'
                    }`}
                  >
                    {t.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="mt-4 flex items-center space-x-1.5 text-xs text-eggplant-800">
                  <Users className="w-4 h-4 text-eggplant-600" />
                  <span>
                    Seating Capacity: <strong>{t.capacity} Guests</strong>
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-beige-200/60 flex items-center justify-end space-x-2">
                <button
                  onClick={() => openEditModal(t)}
                  className="p-1.5 rounded-lg border border-beige-300 text-eggplant-700 hover:text-eggplant-950 hover:bg-beige-100/60 transition-colors"
                  title="Edit Table"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteTable(t._id)}
                  className="p-1.5 rounded-lg border border-beige-300 text-eggplant-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Delete Table"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add or Edit Table */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-eggplant-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl border border-beige-200/80 p-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-beige-200/60 pb-3">
              <h3 className="font-serif font-bold text-eggplant-950 text-xl">
                {editingTable ? 'Edit Table Settings' : 'Add New Table'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-eggplant-400 hover:text-eggplant-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                  Table Number or Name *
                </label>
                <input
                  type="text"
                  required
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. Table 1 or Booth A"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    Seating Capacity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    Location / Type
                  </label>
                  <select
                    value={locationType}
                    onChange={(e) => setLocationType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950"
                  >
                    <option value="indoor">Indoor</option>
                    <option value="outdoor">Outdoor / Patio</option>
                    <option value="window">Window Side</option>
                    <option value="booth">Booth</option>
                    <option value="rooftop">Rooftop</option>
                    <option value="private">VIP / Private</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-eggplant-800 focus:ring-eggplant-700 border-beige-300"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-eggplant-800">
                  Available for reservations (Active)
                </label>
              </div>

              <div className="pt-4 border-t border-beige-200/60 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-beige-300 text-eggplant-700 hover:bg-beige-100/60 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white text-xs font-bold shadow-sm shadow-eggplant-800/20 disabled:opacity-50 tracking-wide"
                >
                  {submitting ? 'Saving...' : editingTable ? 'Update Table' : 'Add Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

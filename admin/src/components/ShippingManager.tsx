"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface ShippingZone {
  id: string;
  name: string;
  code: string;
  costAmount: number; // in piasters/cents
  createdAt: string;
}

export default function ShippingManager() {
  const { locale, t } = useLanguage();
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Form States
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [costEgp, setCostEgp] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const fetchZones = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/shipping-zones");
      if (res.ok) {
        const body = await res.json();
        setZones(body.data ?? body);
      } else {
        setError(t.failedLoadingShipping || "Failed loading shipping zones from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const handleSelect = (zone: ShippingZone) => {
    setSelectedId(zone.id);
    setName(zone.name);
    setCode(zone.code);
    setCostEgp(zone.costAmount / 100); // Convert piasters to EGP for UI
  };

  const handleReset = () => {
    setSelectedId(null);
    setName("");
    setCode("");
    setCostEgp(0);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name,
      code: code.toUpperCase(),
      costAmount: Math.round(costEgp * 100), // Convert EGP to piasters for DB
    };

    try {
      const url = selectedId
        ? `http://localhost:5000/v1/admin/shipping-zones/${selectedId}`
        : "http://localhost:5000/v1/admin/shipping-zones";
      const method = selectedId ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        handleReset();
        fetchZones();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to save shipping zone.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.confirmDeleteShippingZone || "Are you sure you want to delete this shipping zone?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/shipping-zones/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        handleReset();
        fetchZones();
      } else {
        alert("Failed to delete shipping zone.");
      }
    } catch (err) {
      alert("Error contacting API.");
    }
  };

  const filteredZones = zones.filter(
    (z) =>
      z.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      z.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">{t.shippingZonesTitle}</h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.shippingZonesSubtitle}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder={t.searchShippingPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading && zones.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingShipping}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Zones Table (Left) */}
          <div className="lg:col-span-3 border border-outline-variant rounded-2xl overflow-hidden bg-surface-container-high/20 h-fit max-h-[550px] overflow-y-auto">
            <table className="min-w-full divide-y divide-outline-variant text-xs text-left">
              <thead className="bg-surface-container-high/60 text-on-surface-variant font-semibold uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-6 py-4">{t.colGovZoneName}</th>
                  <th className="px-6 py-4">{t.colGovCode}</th>
                  <th className="px-6 py-4">{t.colGovFee}</th>
                  <th className="px-6 py-4 text-right">{t.colGovAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredZones.map((zone) => {
                  const isSelected = selectedId === zone.id;
                  return (
                    <tr 
                      key={zone.id} 
                      onClick={() => handleSelect(zone)}
                      className={`cursor-pointer transition-colors ${
                        isSelected 
                          ? "bg-primary/10 border-l-2 border-l-primary" 
                          : "hover:bg-surface-container-high/20"
                      }`}
                    >
                      <td className="px-6 py-4 font-semibold text-on-surface">{zone.name}</td>
                      <td className="px-6 py-4 font-mono text-on-surface-variant uppercase">{zone.code}</td>
                      <td className="px-6 py-4 font-semibold text-primary">{zone.costAmount / 100} {locale === "ar" ? t.currency : "EGP"}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(zone.id);
                          }}
                          className="text-red-400 hover:text-red-500 font-bold hover:underline cursor-pointer"
                        >
                          {t.actionDelete}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Zones Form (Right) */}
          <form onSubmit={handleSave} className="lg:col-span-2 border border-outline-variant p-6 rounded-2xl bg-surface-container-high/40 glass-effect h-fit space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-outline-variant pb-2">
              <h3 className="text-sm font-bold font-headline text-on-surface">
                {selectedId ? t.editZoneDetails : t.createNewZone}
              </h3>
              {!selectedId && (
                <span className="text-[10px] font-bold text-primary uppercase bg-primary/10 px-2 py-0.5 rounded">
                  {locale === "ar" ? "جديد" : "NEW"}
                </span>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {t.governorateNameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ismailia"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {t.governorateCodeLabel}
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. ISMAILIA"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {t.shippingCostLabel}
              </label>
              <input
                type="number"
                required
                value={costEgp || ""}
                onChange={(e) => setCostEgp(Number(e.target.value))}
                placeholder="e.g. 60"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold text-on-primary bg-primary hover:bg-primary/95 transition-all shadow-md cursor-pointer"
              >
                {saving ? t.saving : selectedId ? t.updateZoneBtn : t.createZoneBtn}
              </button>
              {selectedId && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-2.5 px-4 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-secondary transition-all cursor-pointer"
                >
                  {t.cancel}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

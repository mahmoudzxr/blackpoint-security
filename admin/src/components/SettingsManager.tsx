"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface Setting {
  id: string;
  namespace: string;
  key: string;
  value: string;
  isPublic: boolean;
  createdAt: string;
}

interface AdminAccount {
  id: string;
  email: string;
  fullName: string;
  status: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export default function SettingsManager() {
  const { locale, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"settings" | "accounts">("settings");
  const [superAdminEmail, setSuperAdminEmail] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Settings states
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Settings form states
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [namespace, setNamespace] = useState("system");
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [savingSetting, setSavingSetting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Admin accounts states
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [adminsError, setAdminsError] = useState<string | null>(null);
  const [editingAdmin, setEditingAdmin] = useState<AdminAccount | null>(null);

  // Admin account creation form states
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);

  useEffect(() => {
    // Decode token to check email
    const token = localStorage.getItem("admin_token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const email = payload.email || "";
        setSuperAdminEmail(email);
        setIsSuperAdmin(email === "admin@example.com" || payload.roles?.includes("Super Admin") || payload.roles?.includes("super_admin"));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const fetchSettings = async () => {
    setLoadingSettings(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/settings");
      if (res.ok) {
        const body = await res.json();
        setSettings(body.data ?? body);
      } else {
        setSettingsError(t.failedLoadingSettings || "Failed loading settings.");
      }
    } catch (err) {
      setSettingsError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoadingSettings(false);
    }
  };

  const fetchAdmins = async () => {
    if (!isSuperAdmin) return;
    setLoadingAdmins(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/auth/accounts");
      if (res.ok) {
        const body = await res.json();
        setAdmins(body.data ?? body);
      } else {
        setAdminsError(t.failedLoadingAdmins || "Failed to load admin accounts.");
      }
    } catch (err) {
      setAdminsError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoadingAdmins(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (activeTab === "accounts" && isSuperAdmin) {
      fetchAdmins();
    }
  }, [activeTab, isSuperAdmin]);

  const handleSelectSetting = (setting: Setting) => {
    setSelectedKey(setting.key);
    setNamespace(setting.namespace);
    setKey(setting.key);
    setValue(setting.value);
    setIsPublic(setting.isPublic);
  };

  const handleResetSetting = () => {
    setSelectedKey(null);
    setNamespace("system");
    setKey("");
    setValue("");
    setIsPublic(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const body = await res.json();
        const data = body.data ?? body;
        if (data.isDiagnosticError) {
          console.error("DIAGNOSTIC ERROR FROM SERVER:", data);
          alert(`Server Diagnostic Error: ${data.message}`);
          setUploadingFile(false);
          return;
        }
        setValue(data.publicUrl || data.url || "");
      } else {
        alert("Failed to upload file.");
      }
    } catch (err) {
      alert("Error uploading file.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveSetting = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSetting(true);

    const payload = {
      namespace,
      value,
      isPublic,
    };

    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/settings/${key}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        handleResetSetting();
        fetchSettings();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to save setting.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSavingSetting(false);
    }
  };

  const handleDeleteSetting = async (targetKey: string) => {
    if (!confirm(`Are you sure you want to delete setting "${targetKey}"?`)) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/settings/${targetKey}`, {
        method: "DELETE",
      });
      if (res.ok) {
        handleResetSetting();
        fetchSettings();
      } else {
        alert("Failed to delete setting.");
      }
    } catch (err) {
      alert("Error contacting API.");
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdmin(true);

    const payload = {
      email: newAdminEmail,
      fullName: newAdminName,
      passwordHashOrPlain: newAdminPassword,
    };

    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/auth/accounts", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPassword("");
        fetchAdmins();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to create admin account.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleDeleteAdmin = async (adminId: string, email: string) => {
    if (!confirm(`${t.confirmDeleteAdmin || "Are you sure you want to delete this admin account?"} "${email}"?`)) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/auth/accounts/${adminId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchAdmins();
      } else {
        alert("Failed to delete admin.");
      }
    } catch (err) {
      alert("Error contacting API.");
    }
  };

  const handleSelectEditAdmin = (admin: AdminAccount) => {
    setEditingAdmin(admin);
    setNewAdminName(admin.fullName);
    setNewAdminEmail(admin.email);
    setNewAdminPassword("");
  };

  const handleCancelEditAdmin = () => {
    setEditingAdmin(null);
    setNewAdminName("");
    setNewAdminEmail("");
    setNewAdminPassword("");
  };

  const handleUpdateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setSavingAdmin(true);

    const payload: any = {
      email: newAdminEmail,
      fullName: newAdminName,
    };
    if (newAdminPassword) {
      payload.password = newAdminPassword;
    }

    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/auth/accounts/${editingAdmin.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        if (editingAdmin.email === superAdminEmail) {
          setSuperAdminEmail(newAdminEmail);
          alert(t.selfUpdateSuccess || "Account updated successfully! Please note that if you changed your email address or password, you may need to log out and log back in to fully apply the credentials.");
        } else {
          alert("Admin account updated successfully!");
        }
        handleCancelEditAdmin();
        fetchAdmins();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to update admin account.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSavingAdmin(false);
    }
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-bold font-headline text-on-surface">
          {activeTab === "settings" ? t.systemSettings : t.adminAccounts}
        </h2>
        <p className="text-xs text-on-surface-variant font-light mt-1">
          {activeTab === "settings"
            ? t.settingsSubtitle || "Manage system-wide parameters, order counters, and contact details."
            : t.activeAdmins || "Manage and review admin credentials and accounts."}
        </p>
      </div>

      {/* Tab Navigation (Visible for Super Admin only) */}
      {isSuperAdmin && (
        <div className="flex border-b border-outline-variant/60 gap-4">
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "settings"
                ? "border-primary text-primary font-bold"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.systemSettings}
          </button>
          <button
            onClick={() => setActiveTab("accounts")}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "accounts"
                ? "border-primary text-primary font-bold"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.adminAccounts}
          </button>
        </div>
      )}

      {/* View: Settings */}
      {activeTab === "settings" && (
        <>
          {settingsError && (
            <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
              {settingsError}
            </div>
          )}

          {loadingSettings && settings.length === 0 ? (
            <div className="text-center py-20 text-on-surface-variant font-light text-sm">
              {t.loading || "Loading settings..."}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Settings Grid (Left) */}
              <div className="lg:col-span-3 border border-outline-variant p-4 rounded-2xl bg-surface-container-high/20 space-y-3 h-fit max-h-[550px] overflow-y-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block border-b border-outline-variant pb-2">
                  {t.systemSettings}
                </span>
                {settings.length === 0 ? (
                  <p className="text-center py-12 text-xs text-on-surface-variant font-light">
                    No settings registered.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {settings.map((setting) => {
                      const isSelected = selectedKey === setting.key;
                      return (
                        <div
                          key={setting.id}
                          onClick={() => handleSelectSetting(setting)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                            isSelected
                              ? "bg-primary/10 border-primary/40 text-primary shadow-sm"
                              : "bg-surface-container-high/30 border-outline-variant hover:border-primary/20 text-on-surface"
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-[10px] text-on-surface-variant font-mono uppercase tracking-wider">
                                {setting.namespace}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[8px] font-bold ${
                                  setting.isPublic
                                    ? "bg-green-400/10 text-green-400"
                                    : "bg-yellow-400/10 text-yellow-400"
                                }`}
                              >
                                {setting.isPublic ? "Public" : "Private"}
                              </span>
                            </div>
                            <h4 className="font-bold font-headline text-xs mt-1 text-on-surface truncate">
                              {setting.key}
                            </h4>
                            <p className="font-mono text-sm font-semibold mt-2 text-primary truncate">
                              {setting.value}
                            </p>
                          </div>
                          <div className="flex justify-between items-center text-[10px] border-t border-outline-variant/40 pt-2 mt-1">
                            <span className="text-on-surface-variant font-light">
                              {new Date(setting.createdAt).toLocaleDateString()}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSetting(setting.key);
                              }}
                              className="text-red-400 hover:text-red-500 font-bold hover:underline cursor-pointer"
                            >
                              {t.actionDelete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Settings Form (Right) */}
              <form
                onSubmit={handleSaveSetting}
                className="lg:col-span-2 border border-outline-variant p-6 rounded-2xl bg-surface-container-high/40 glass-effect h-fit space-y-4 text-xs"
              >
                <h3 className="text-sm font-bold font-headline text-on-surface border-b border-outline-variant pb-2">
                  {selectedKey ? t.editZoneDetails || "Edit Setting" : t.createNewCategory || "Create Setting"}
                </h3>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    Namespace
                  </label>
                  <input
                    type="text"
                    required
                    value={namespace}
                    onChange={(e) => setNamespace(e.target.value)}
                    placeholder="e.g. system"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    Config Key
                  </label>
                  <input
                    type="text"
                    required
                    disabled={selectedKey !== null}
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="e.g. order_counter"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    Value
                  </label>
                  <textarea
                    required
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="e.g. 1000 or /uploads/..."
                    rows={3}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                  />
                  <div className="mt-2">
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                      {t.uploadImageFile || "Or Upload Media File"}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploadingFile}
                      className="w-full text-[10px] text-on-surface-variant file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-primary file:text-on-primary hover:file:bg-primary/95 cursor-pointer"
                    />
                    {uploadingFile && <p className="text-[10px] text-primary mt-1 animate-pulse">Uploading file...</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 text-primary focus:ring-primary border-outline-variant bg-secondary rounded"
                  />
                  <label htmlFor="isPublic" className="font-semibold text-on-surface-variant cursor-pointer select-none">
                    {t.exposePublicApi || "Expose in Public API"}
                  </label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={savingSetting}
                    className="flex-1 py-2.5 rounded-lg text-xs font-bold text-on-primary bg-primary hover:bg-primary/95 transition-all shadow-md cursor-pointer"
                  >
                    {savingSetting ? t.saving : selectedKey ? t.updateCategoryBtn || "Save" : t.createCategoryBtn || "Create"}
                  </button>
                  {selectedKey && (
                    <button
                      type="button"
                      onClick={handleResetSetting}
                      className="py-2.5 px-4 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-secondary transition-all cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {/* View: Admin Accounts */}
      {activeTab === "accounts" && isSuperAdmin && (
        <>
          {adminsError && (
            <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
              {adminsError}
            </div>
          )}

          {loadingAdmins && admins.length === 0 ? (
            <div className="text-center py-20 text-on-surface-variant font-light text-sm">
              {t.loading || "Loading accounts..."}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Admin Accounts List (Left) */}
              <div className="lg:col-span-3 border border-outline-variant p-4 rounded-2xl bg-surface-container-high/20 space-y-3 h-fit max-h-[550px] overflow-y-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block border-b border-outline-variant pb-2">
                  {t.activeAdmins || "Active Admin Accounts"}
                </span>

                <div className="divide-y divide-outline-variant/60">
                  {admins.map((admin) => {
                    const isSelf = admin.email === superAdminEmail;
                    const isSystemSuper = admin.email === "admin@example.com";
                    const canDelete = !isSelf && !isSystemSuper;

                    return (
                      <div key={admin.id} className="py-4 flex justify-between items-center gap-4 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-on-surface">{admin.fullName}</span>
                            {isSystemSuper && (
                              <span className="bg-primary/20 text-primary text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase">
                                Super
                              </span>
                            )}
                          </div>
                          <span className="text-on-surface-variant block font-mono text-[10px] mt-0.5">{admin.email}</span>
                          <span className="text-on-surface-variant text-[9px] block font-light mt-1.5">
                            {t.createdLabel || "Created"}: {new Date(admin.createdAt).toLocaleDateString()}
                            {admin.lastLoginAt && ` • ${t.whatsAppLogLabel || "Last Login"}: ${new Date(admin.lastLoginAt).toLocaleDateString()}`}
                          </span>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => handleSelectEditAdmin(admin)}
                            className="text-primary hover:text-primary-hover font-bold hover:underline cursor-pointer"
                          >
                            {t.actionEdit || "Edit"}
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteAdmin(admin.id, admin.email)}
                              className="text-red-400 hover:text-red-500 font-bold hover:underline cursor-pointer"
                            >
                              {t.actionDelete || "Delete"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admin Registration Form (Right) */}
              <form
                onSubmit={editingAdmin ? handleUpdateAdmin : handleCreateAdmin}
                className="lg:col-span-2 border border-outline-variant p-6 rounded-2xl bg-surface-container-high/40 glass-effect h-fit space-y-4 text-xs"
              >
                <h3 className="text-sm font-bold font-headline text-on-surface border-b border-outline-variant pb-2">
                  {editingAdmin ? (t.editAdminAccount || "Edit Admin Account") : (t.registerNewAdmin || "Register New Admin")}
                </h3>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    {t.adminNameLabel || "Full Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="e.g. Aly Mostafa"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    {t.emailAddress || "Email Address"}
                  </label>
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="e.g. aly@example.com"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                    {t.password || "Password"} {editingAdmin && `(${t.optional || "Optional"})`}
                  </label>
                  <input
                    type="password"
                    required={!editingAdmin}
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder={editingAdmin ? "•••••••• (leave blank to keep current)" : "••••••••"}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingAdmin}
                    className="flex-1 py-2.5 rounded-lg text-xs font-bold text-on-primary bg-primary hover:bg-primary/95 transition-all shadow-md cursor-pointer"
                  >
                    {savingAdmin ? t.saving : editingAdmin ? (t.updateAccountBtn || "Save Changes") : (t.createAccountBtn || "Create Admin Account")}
                  </button>
                  {editingAdmin && (
                    <button
                      type="button"
                      onClick={handleCancelEditAdmin}
                      className="py-2.5 px-4 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-secondary transition-all cursor-pointer"
                    >
                      {t.cancel || "Cancel"}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}

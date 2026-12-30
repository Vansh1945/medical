import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Pill,
  ChevronDown,
  ExternalLink,
  RotateCcw,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export function SidebarNav({
  navGroups,
  tenants,
  activeTenant,
  onSelectTenant,
  onResetDemo,
  onCloseMobile,
  collapsed = false,
  onToggleCollapse,
}) {
  return (
    <div className="flex h-full flex-col bg-navy text-slate-200 select-none">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center border-b border-navy-700 shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm shrink-0">
            <Pill className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-white tracking-tight leading-none truncate">
                MedLedger Pro
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Pharmacy SaaS • Demo</p>
            </div>
          )}
        </Link>

        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-navy-700 hover:text-white transition-colors"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && onToggleCollapse && (
        <div className="hidden lg:flex justify-center py-2 border-b border-navy-700/80">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-700 hover:text-white transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tenant Switcher */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-navy-700/80">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Active Pharmacy Tenant
          </label>
          <div className="relative">
            <select
              value={activeTenant.id}
              onChange={(e) => onSelectTenant(e.target.value)}
              className="w-full appearance-none rounded-lg bg-navy-700/90 border border-slate-600/80 pl-3 pr-8 py-2 text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.profile.name}
                </option>
              ))}
            </select>
            <ChevronDown className="h-4 w-4 text-slate-300 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center rounded-lg py-2 text-xs font-medium transition-colors ${
                        collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                      } ${
                        isActive
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-slate-300 hover:bg-navy-700/70 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-2.5 border-t border-navy-700 space-y-2 shrink-0">
        <Link
          to={`/pharmacy/${activeTenant.slug}`}
          title={collapsed ? 'View Public Storefront' : undefined}
          className={`flex items-center justify-center gap-2 w-full rounded-lg bg-navy-700 hover:bg-slate-700 py-2 text-xs font-medium text-white transition-colors ${
            collapsed ? 'px-2' : 'px-3'
          }`}
        >
          <ExternalLink className="h-3.5 w-3.5 text-primary-200 shrink-0" />
          {!collapsed && <span>View Public Storefront</span>}
        </Link>
        <button
          type="button"
          onClick={onResetDemo}
          title={collapsed ? 'Reset Demo Data' : undefined}
          className={`flex items-center justify-center gap-1.5 w-full rounded-lg border border-slate-700 py-1.5 text-[11px] text-slate-400 hover:text-white hover:border-slate-500 transition-colors ${
            collapsed ? 'px-2' : 'px-3'
          }`}
        >
          <RotateCcw className="h-3 w-3 shrink-0" />
          {!collapsed && <span>Reset Demo Data</span>}
        </button>
      </div>
    </div>
  );
}

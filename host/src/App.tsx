import React, { useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import mfe from "./mfe.json";
import { registerApplication, start } from "../routerManager.js";

function HostPlaceholder({ title }: { title: string }) {
  return (
    <div style={{ padding: 24 }}>
      <h1>{title}</h1>
      <p>这是主应用内置的页面。</p>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const apps = useMemo(() => mfe.apps, []);

  useEffect(() => {
    apps.forEach((cfg) => {
      if (cfg.appCode === "remote1") {
        registerApplication({
          name: cfg.appCode,
          app: async () => {
            return (await import("remote/mfeApp")) as {
              bootstrap: () => Promise<void>;
              mount: () => Promise<void>;
              unmount: () => Promise<void>;
            };
          },
          activeWhen: (path: string) =>
            cfg.routes.some((r: string) => path.startsWith(r)),
        });
      } else {
        registerApplication({
          name: cfg.appCode,
          app: async () => ({
            bootstrap: async () => {},
            mount: async () => {
              const el = document.getElementById("subapp-root");
              if (el) {
                el.innerHTML = `<div style="padding:24px"><h2>${cfg.name}</h2><p>这是 Host 内的页面（${cfg.code}）。</p></div>`;
              }
            },
            unmount: async () => {
              const el = document.getElementById("subapp-root");
              if (el) el.innerHTML = "";
            },
          }),
          activeWhen: (path: string) =>
            cfg.routes.some((r: string) => path.startsWith(r)),
        });
      }
    });
    start();
  }, [apps]);

  const activeApp = useMemo(() => {
    const path = location.pathname;
    return (
      apps.find((a) => a.routes.some((r) => path.startsWith(r))) ?? apps[0]
    );
  }, [apps, location.pathname]);

  const sidebarRoutes = activeApp?.routes ?? [];

  return (
    <div>
      <div
        style={{
          background: "#f0f0f0",
          padding: "10px 24px",
          display: "flex",
          gap: "20px",
          borderBottom: "1px solid #ccc",
          marginBottom: "0",
        }}
      >
        {apps.map((m) => (
          <div
            key={m.appCode}
            onClick={() => navigate(m.routes[0])}
            style={{
              cursor: "pointer",
              fontWeight: activeApp?.appCode === m.appCode ? "bold" : "normal",
              color: activeApp?.appCode === m.appCode ? "#1890ff" : "#333",
            }}
          >
            {m.name}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
        <div
          style={{
            width: 220,
            borderRight: "1px solid #eee",
            padding: "12px",
            background: "#fafafa",
          }}
        >
          {sidebarRoutes.map((r) => (
            <div
              key={r}
              onClick={() => navigate(r)}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                cursor: "pointer",
                background: location.pathname.startsWith(r)
                  ? "#e6f4ff"
                  : "transparent",
                color: location.pathname.startsWith(r) ? "#1677ff" : "#333",
                marginBottom: 8,
              }}
            >
              {r}
            </div>
          ))}
        </div>

        <div style={{ flex: 1, padding: 24 }}>
          <div id="subapp-root" />
        </div>
      </div>
    </div>
  );
}

import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "../vendor/react-jsx-runtime.js";
const paths = {
    grid: (_jsx(_Fragment, { children: _jsx("path", { d: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" }) })),
    list: _jsx("path", { d: "M4 6h16M4 12h16M4 18h10" }),
    calendar: (_jsx(_Fragment, { children: _jsx("path", { d: "M4 5h16v16H4zM4 10h16M9 3v4M15 3v4" }) })),
    chart: _jsx("path", { d: "M4 20V10M10 20V4M16 20v-7M22 20H2" }),
    card: (_jsx(_Fragment, { children: _jsx("path", { d: "M2 6h20v12H2zM2 10h20M6 15h4" }) })),
    sliders: (_jsxs(_Fragment, { children: [_jsx("path", { d: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" }), _jsx("circle", { cx: "16", cy: "6", r: "2" }), _jsx("circle", { cx: "10", cy: "12", r: "2" }), _jsx("circle", { cx: "18", cy: "18", r: "2" })] })),
    plus: _jsx("path", { d: "M12 5v14M5 12h14" }),
    search: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "11", cy: "11", r: "7" }), _jsx("path", { d: "m16.5 16.5 4 4" })] })),
    close: _jsx("path", { d: "M6 6l12 12M18 6L6 18" }),
    check: _jsx("path", { d: "m5 12 5 5L19 7" }),
    trash: _jsx("path", { d: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" }),
    pause: _jsx("path", { d: "M9 5v14M15 5v14" }),
    play: _jsx("path", { d: "M7 4l12 8-12 8z" }),
    external: _jsx("path", { d: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" }),
    bell: _jsx("path", { d: "M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0" }),
    arrow: _jsx("path", { d: "M5 12h14M13 6l6 6-6 6" }),
    clock: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "8" }), _jsx("path", { d: "M12 8v4l3 2" })] })),
    repeat: _jsx("path", { d: "M4 10V8a3 3 0 0 1 3-3h10l-3-3M20 14v2a3 3 0 0 1-3 3H7l3 3" }),
    download: _jsx("path", { d: "M12 4v11M8 11l4 4 4-4M5 20h14" }),
    upload: _jsx("path", { d: "M12 16V5M8 9l4-4 4 4M5 20h14" }),
    spark: _jsx("path", { d: "M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" }),
};
export function Icon({ name, size = 16 }) {
    return (_jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false", children: paths[name] ?? null }));
}

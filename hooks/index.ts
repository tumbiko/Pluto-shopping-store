import * as React from "react"
export function useOutsideClick<T extends HTMLElement = HTMLElement>(callback: () => void, active: boolean = true) {
    const ref = React.useRef<T>(null);

    React.useEffect(() => {
        if (!active) return;

        const handleClickOutside = (e: PointerEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                callback();
            }
        };

        document.addEventListener("pointerdown", handleClickOutside);
        return () => {
            document.removeEventListener("pointerdown", handleClickOutside);
        };
    }, [callback, active]);
    return ref;
}
import * as React from "react"
export function useOutsideClick<T extends HTMLElement = HTMLElement>(callback: () => void, active: boolean = true) {
    const ref = React.useRef<T>(null);

    React.useEffect(() => {
        if (!active) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                callback();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [callback, active]);
    return ref;
}
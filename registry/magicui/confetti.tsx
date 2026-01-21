import type { ReactNode } from "react";
import React, {
    createContext,
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
} from "react";
import type {
    GlobalOptions as ConfettiGlobalOptions,
    CreateTypes as ConfettiInstance,
    Options as ConfettiOptions,
} from "canvas-confetti";
import confetti from "canvas-confetti";

type Api = {
    fire: (options?: ConfettiOptions) => void;
};

type Props = {
    children?: ReactNode;
    options?: ConfettiOptions;
    globalOptions?: ConfettiGlobalOptions;
    className?: string;
    style?: React.CSSProperties;
    onMouseEnter?: () => void;
    handleClick?: () => void;
};

export type ConfettiRef = Api;

const ConfettiContext = createContext<Api | null>(null);

export const Confetti = forwardRef<ConfettiRef, Props>((props, ref) => {
    const {
        children,
        options,
        globalOptions,
        className,
        style,
        onMouseEnter,
        handleClick,
        ...rest
    } = props;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const confettiInstanceRef = useRef<ConfettiInstance | null>(null);

    const fire = useCallback(
        (opts = {}) => {
            try {
                confettiInstanceRef.current?.({ ...options, ...opts });
            } catch (error) {
                console.error("Confetti error:", error);
            }
        },
        [options],
    );

    const api = useMemo(() => ({ fire }), [fire]);

    useImperativeHandle(ref, () => api, [api]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            confettiInstanceRef.current = confetti.create(canvas, {
                ...globalOptions,
                resize: true,
            });
        }
        return () => {
            confettiInstanceRef.current = null;
        };
    }, [globalOptions]);

    return (
        <ConfettiContext.Provider value={api}>
            <canvas
                ref={canvasRef}
                className={className}
                style={style}
                onMouseEnter={onMouseEnter}
                onClick={handleClick}
                {...rest}
            />
            {children}
        </ConfettiContext.Provider>
    );
});

Confetti.displayName = "Confetti";

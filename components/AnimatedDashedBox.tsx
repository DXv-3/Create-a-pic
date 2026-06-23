import React, { useState } from 'react';

interface AnimatedDashedBoxProps extends React.HTMLAttributes<HTMLDivElement> {
    rx?: number;
    hideBorder?: boolean;
}

export function AnimatedDashedBox({ children, className, onClick, rx = 24, hideBorder = false, ...props }: AnimatedDashedBoxProps) {
    const [stage, setStage] = useState(0);

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (stage === 0 && !hideBorder) {
            setStage(1);
            setTimeout(() => setStage(2), 2000);
            setTimeout(() => setStage(3), 2200);
        }
        onClick?.(e);
    };

    return (
        <div onClick={handleClick} className={`relative group ${className}`} style={{ borderRadius: rx }} {...props}>
            {!hideBorder && stage < 3 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ borderRadius: rx }}>
                    <rect 
                        x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)"
                        rx={rx - 1} 
                        fill="none" 
                        stroke="rgba(255,255,255,0.2)" 
                        strokeWidth="2" 
                        strokeDasharray={stage >= 2 ? "10000 0" : "10 10"}
                        className={`transition-all duration-300 ${stage === 1 ? 'animate-dash-ccw' : ''}`}
                    />
                </svg>
            )}
            
            {!hideBorder && (
                <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 z-10 ${stage === 3 ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="absolute inset-0 rounded-[inherit] faint-gradient-mask animate-gradient-x pointer-events-none" style={{ borderRadius: rx }}></div>
                </div>
            )}

            {children}
        </div>
    );
}

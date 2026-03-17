'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VIETNAM_LOCATIONS, getLocationLabel } from '@/constants';

interface LocationSelectProps {
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
    placeholder?: string;
    className?: string;
}

export function LocationSelect({
    value,
    onChange,
    error = false,
    placeholder = 'Chọn tỉnh/thành phố',
    className
}: LocationSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedLabel = value ? getLocationLabel(value) : placeholder;

    return (
        <div ref={dropdownRef} className={cn("relative", className)}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    'w-full h-11 px-4 pr-10 rounded-lg border bg-background text-left flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-ring',
                    error ? 'border-destructive' : 'border-input',
                    !value && 'text-muted-foreground'
                )}
            >
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="truncate">{selectedLabel}</span>
            </button>
            <ChevronDown className={cn(
                "absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none transition-transform",
                isOpen && "rotate-180"
            )} />

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-[100] overflow-hidden p-1">
                    <div className="max-h-[360px] overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => { onChange(''); setIsOpen(false); }}
                            className={cn(
                                'w-full px-3 py-2.5 text-left text-sm rounded-md hover:bg-muted transition-colors flex items-center justify-between',
                                !value && 'bg-primary/10 text-primary font-medium'
                            )}
                        >
                            {placeholder}
                            {!value && <Check className="h-4 w-4" />}
                        </button>
                        {VIETNAM_LOCATIONS.map((loc) => (
                            <button
                                key={loc.value}
                                type="button"
                                onClick={() => { onChange(loc.value); setIsOpen(false); }}
                                className={cn(
                                    'w-full px-3 py-2.5 text-left text-sm rounded-md hover:bg-muted transition-colors flex items-center justify-between',
                                    value === loc.value && 'bg-primary/10 text-primary font-medium'
                                )}
                            >
                                {loc.label}
                                {value === loc.value && <Check className="h-4 w-4" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

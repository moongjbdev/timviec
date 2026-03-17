import { useState, useEffect, useRef } from 'react';
import { Check, ChevronsUpDown, X, Loader2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { useDebounce } from '@/hooks/use-debounce';

export interface Skill {
    id: string;
    name: string;
}

interface SkillSelectorProps {
    value: string[]; // Array of skill IDs
    onChange: (value: string[]) => void;
    error?: string;
}

export function SkillSelector({ value = [], onChange, error }: SkillSelectorProps) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [skills, setSkills] = useState<Skill[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    // Debounce search term to avoid too many API calls
    const debouncedSearch = useDebounce(searchTerm, 300);

    // Fetch initial selected skills details if needed (not needed if we store full objects, but prop is IDs)
    // For simplicity, we'll fetch all or search. 
    // Ideally we should have an endpoint to get details of selected IDs if they are not in the search list.
    // For now, let's assume we search and select.

    useEffect(() => {
        const fetchSkills = async () => {
            setLoading(true);
            try {
                const response = await apiClient.get('/jobs/skills/search', {
                    params: { keyword: debouncedSearch }
                });
                setSkills(response.data.data || []);
            } catch (err) {
                console.error('Failed to fetch skills', err);
            } finally {
                setLoading(false);
            }
        };

        fetchSkills();
    }, [debouncedSearch]);

    // Handle clicks outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Sync selectedSkills state with value prop (IDs) when skills list updates or value changes
    // This is a bit tricky if the selected skill is not in the current search results.
    // However, for a simple select, we might need to maintain the selected objects.
    // Let's modify the component to keep track of selected objects internally or fetch them.
    // Since we don't have getSkillsByIds endpoint easily visible, we might rely on the fact that
    // the user selects them from the list. 
    // If this is an edit form, we might have trouble showing names of pre-selected skills if we don't fetch them.
    // For "New Job", it's fine.

    const handleSelect = (skill: Skill) => {
        if (value.includes(skill.id)) {
            onChange(value.filter((id) => id !== skill.id));
            setSelectedSkills(selectedSkills.filter((s) => s.id !== skill.id));
        } else {
            onChange([...value, skill.id]);
            setSelectedSkills([...selectedSkills, skill]);
        }
        setSearchTerm(''); // Clear search after select? Maybe not.
    };

    const handleRemove = (skillId: string) => {
        onChange(value.filter((id) => id !== skillId));
        setSelectedSkills(selectedSkills.filter((s) => s.id !== skillId));
    };

    // Determine which skills to display in the "Selected" area.
    // If we are in "New Job" mode, selectedSkills state is enough.
    // If we are editing, we might need to populate selectedSkills from value. 
    // For now let's focus on New Job.

    return (
        <div className="space-y-3" ref={containerRef}>
            <div className="relative">
                <div
                    className={cn(
                        "flex min-h-[44px] w-full flex-wrap gap-2 rounded-lg border bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                        error ? "border-destructive" : "border-input"
                    )}
                    onClick={() => setOpen(true)}
                >
                    {selectedSkills.map((skill) => (
                        <span
                            key={skill.id}
                            className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                        >
                            {skill.name}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemove(skill.id);
                                }}
                                className="ml-1 rounded-full hover:bg-secondary-foreground/20"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))}
                    <input
                        type="text"
                        className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground min-w-[120px]"
                        placeholder={selectedSkills.length === 0 ? "Tìm kiếm kỹ năng..." : ""}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setOpen(true);
                        }}
                        onFocus={() => setOpen(true)}
                    />
                </div>

                {/* Dropdown */}
                {open && (
                    <div className="absolute top-full z-50 mt-1 w-full rounded-md border bg-popover shadow-md animate-in fade-in-0 zoom-in-95">
                        <div className="max-h-60 overflow-auto p-1">
                            {loading ? (
                                <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang tải...
                                </div>
                            ) : skills.length === 0 ? (
                                <div className="py-6 text-center text-sm text-muted-foreground">
                                    Không tìm thấy kỹ năng nào.
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {skills.map((skill) => {
                                        const isSelected = value.includes(skill.id);
                                        return (
                                            <div
                                                key={skill.id}
                                                className={cn(
                                                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                                                    isSelected && "bg-accent/50"
                                                )}
                                                onClick={() => handleSelect(skill)}
                                            >
                                                {skill.name}
                                                {isSelected && (
                                                    <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
                                                        <Check className="h-4 w-4 text-primary" />
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

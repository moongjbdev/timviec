'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
    Search,
    Building2,
    MapPin,
    Users,
    Briefcase,
    Loader2,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

interface Company {
    id: string;
    name: string;
    slug?: string;
    logoUrl?: string;
    bannerUrl?: string;
    tagline?: string;
    description?: string;
    industry?: string;
    companySize?: string;
    location?: string;
    jobCount?: number;
}

const companySizes: Record<string, string> = {
    'STARTUP': '1-10',
    'SMALL': '11-50',
    'MEDIUM': '51-200',
    'LARGE': '201-500',
    'ENTERPRISE': '500+',
};

export default function CompaniesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);

    const keyword = searchParams.get('keyword') || '';
    const page = parseInt(searchParams.get('page') || '1');

    const [localKeyword, setLocalKeyword] = useState(keyword);

    useEffect(() => {
        setLocalKeyword(keyword);
    }, [keyword]);

    useEffect(() => {
        const fetchCompanies = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (keyword) params.set('keyword', keyword);
                params.set('page', String(page - 1));
                params.set('size', '12');

                const response = await apiClient.get(`/companies?${params.toString()}`);
                const data = response.data.data;
                setCompanies(data.content || []);
                setTotalPages(data.totalPages || 1);
                setTotalElements(data.totalElements || 0);
            } catch (err) {
                console.error('Failed to fetch companies:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, [keyword, page]);

    const updateFilters = (newFilters: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(newFilters).forEach(([key, value]) => {
            if (value) params.set(key, value);
            else params.delete(key);
        });
        if (!newFilters.hasOwnProperty('page')) {
            params.set('page', '1');
        }
        router.push(`/companies?${params.toString()}`);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        updateFilters({ keyword: localKeyword });
    };

    return (
        <div className="min-h-screen bg-muted/30">
            {/* Header */}
            <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent py-12 px-4">
                <div className="container mx-auto max-w-6xl">
                    <h1 className="text-3xl font-bold">Khám phá công ty</h1>
                    <p className="text-muted-foreground mt-2">
                        {totalElements > 0
                            ? `Tìm thấy ${totalElements.toLocaleString()} công ty`
                            : 'Tìm hiểu về các nhà tuyển dụng hàng đầu'}
                    </p>

                    {/* Search Form */}
                    <form onSubmit={handleSearch} className="mt-6 flex gap-3 max-w-xl">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm công ty..."
                                value={localKeyword}
                                onChange={(e) => setLocalKeyword(e.target.value)}
                                className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                        </div>
                        <button
                            type="submit"
                            className="h-12 px-6 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                        >
                            Tìm kiếm
                        </button>
                    </form>
                </div>
            </div>

            <div className="container mx-auto max-w-6xl px-4 py-8">
                {/* Results */}
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : companies.length === 0 ? (
                    <div className="text-center py-16 bg-card rounded-xl border border-border">
                        <Building2 className="h-16 w-16 mx-auto text-muted-foreground/30" />
                        <h3 className="mt-4 text-lg font-medium">Không tìm thấy công ty</h3>
                        <p className="mt-2 text-muted-foreground">Thử thay đổi từ khóa tìm kiếm</p>
                        {keyword && (
                            <button
                                onClick={() => {
                                    setLocalKeyword('');
                                    router.push('/companies');
                                }}
                                className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
                            >
                                Xóa từ khóa
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {companies.map((company) => (
                                <Link
                                    key={company.id}
                                    href={`/companies/${company.slug || company.id}`}
                                    className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all"
                                >
                                    {/* Banner */}
                                    <div className="h-24 bg-gradient-to-r from-primary/20 to-accent/20 relative">
                                        {company.bannerUrl && (
                                            <img
                                                src={company.bannerUrl}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                        {/* Logo */}
                                        <div className="absolute -bottom-8 left-4">
                                            <div className="w-16 h-16 rounded-xl bg-card border-4 border-card flex items-center justify-center overflow-hidden shadow-lg">
                                                {company.logoUrl ? (
                                                    <img
                                                        src={company.logoUrl}
                                                        alt={company.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <Building2 className="h-8 w-8 text-muted-foreground" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5 pt-12">
                                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                                            {company.name}
                                        </h3>
                                        {company.tagline && (
                                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                                {company.tagline}
                                            </p>
                                        )}

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-sm text-muted-foreground">
                                            {company.industry && (
                                                <span className="flex items-center gap-1">
                                                    <Briefcase className="h-3.5 w-3.5" />
                                                    {company.industry}
                                                </span>
                                            )}
                                            {company.companySize && (
                                                <span className="flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5" />
                                                    {companySizes[company.companySize] || company.companySize} nhân viên
                                                </span>
                                            )}
                                            {company.location && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {company.location}
                                                </span>
                                            )}
                                        </div>

                                        {company.jobCount !== undefined && company.jobCount > 0 && (
                                            <div className="mt-4 pt-4 border-t border-border">
                                                <span className="text-sm font-medium text-primary">
                                                    {company.jobCount} việc làm đang tuyển
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-10">
                                <button
                                    onClick={() => updateFilters({ page: String(page - 1) })}
                                    disabled={page === 1}
                                    className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (page <= 3) {
                                            pageNum = i + 1;
                                        } else if (page >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = page - 2 + i;
                                        }
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => updateFilters({ page: String(pageNum) })}
                                                className={cn(
                                                    'w-10 h-10 rounded-lg text-sm font-medium transition-colors',
                                                    page === pageNum
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'hover:bg-muted'
                                                )}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    onClick={() => updateFilters({ page: String(page + 1) })}
                                    disabled={page === totalPages}
                                    className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

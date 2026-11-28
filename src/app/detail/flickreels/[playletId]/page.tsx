"use client";

import { UnifiedErrorDisplay } from "@/components/UnifiedErrorDisplay";
import { useFlickReelsDetail } from "@/hooks/useFlickReels";
import { Play, ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter, useParams } from "next/navigation";
import { optimizeBg, optimizePoster } from "@/lib/image-utils";
import { createWatchToken } from "@/lib/watch-session";
import { ProtectedCover, ProtectedHeading, DecoyShield } from "@/components/ProtectedElements";

export default function FlickReelsDetailPage() {
  const params = useParams<{ playletId: string }>();
  const playletId = params.playletId;
  const router = useRouter();

  const { data, isLoading, error } = useFlickReelsDetail(playletId || "");

  if (isLoading) return <DetailSkeleton />;

  if (error || !data?.success) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <UnifiedErrorDisplay 
          title="Drama tidak ditemukan"
          message="Tidak dapat memuat detail drama. Silakan coba lagi atau kembali ke beranda."
          onRetry={() => router.push('/')}
          retryLabel="Kembali ke Beranda"
        />
      </div>
    );
  }

  const handleWatch = () => {
    const token = createWatchToken({ platform: 'flickreels', bookId: playletId, episodeNumber: 1 });
    router.push(`/watch/flickreels/${playletId}?t=${token}`);
  };

  return (
    <main className="min-h-screen pt-20">
      <div className="relative">
        <div className="absolute inset-0 overflow-hidden">
          <ProtectedCover src={optimizeBg(data.cover)} lazy={false} className="w-full h-full opacity-20 blur-3xl scale-110" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-8">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ChevronLeft className="w-5 h-5" />
            <span>Kembali</span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
            <div className="relative group">
              <ProtectedCover src={optimizePoster(data.cover)} lazy={false} className="w-full max-w-[300px] aspect-[2/3] mx-auto rounded-2xl shadow-2xl" />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                <button onClick={handleWatch} className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg">
                  <Play className="w-5 h-5 fill-current" />
                  Tonton Sekarang
                </button>
              </div>
            </div>

            <div className="space-y-6 relative overflow-hidden">
              <div>
                <ProtectedHeading level={1} className="text-3xl md:text-4xl font-bold font-display gradient-text mb-4">{data.title}</ProtectedHeading>
                <DecoyShield seed={data.title} />
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Play className="w-4 h-4" />
                    <span>{data.totalEpisodes} Episode</span>
                  </div>
                </div>
                {data.labels && data.labels.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {data.labels.map((label: string, idx: number) => (
                      <span key={idx} className="tag-pill">{label}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-2">Sinopsis</h3>
                <p className="text-muted-foreground leading-relaxed">{data.description || "Tidak ada deskripsi."}</p>
              </div>

              <button onClick={handleWatch} className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-semibold text-primary-foreground transition-all hover:scale-105 shadow-lg" style={{ background: "var(--gradient-primary)" }}>
                <Play className="w-5 h-5 fill-current" />
                Mulai Menonton
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function DetailSkeleton() {
  return (
    <main className="min-h-screen pt-24 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
          <Skeleton className="aspect-[2/3] w-full max-w-[300px] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-12 w-48 rounded-full" />
          </div>
        </div>
      </div>
    </main>
  );
}

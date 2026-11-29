"use client";

import { UnifiedErrorDisplay } from "@/components/UnifiedErrorDisplay";
import { useMeloloDetail } from "@/hooks/useMelolo";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { Play, ChevronLeft } from "lucide-react";
import { createWatchToken } from "@/lib/watch-session";
import { useRouter, useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { optimizeBg, optimizePoster } from "@/lib/image-utils";
import { ProtectedCover, ProtectedHeading, DecoyShield } from "@/components/ProtectedElements";

export default function MeloloDetailPage() {
  const params = useParams<{ bookId: string }>();
  const router = useRouter();
  const { data, isLoading, error } = useMeloloDetail(params.bookId || "");
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  const rawData = data?.data;
  const bookInfo = rawData?.book_info;
  const videoData = rawData?.video_data;
  const videoList = rawData?.video_list || videoData?.video_list || [];

  const title = bookInfo?.book_name || videoData?.series_title || "";
  const cover = bookInfo?.thumb_url || videoData?.series_cover || "";
  const intro = bookInfo?.abstract || videoData?.series_intro || "";
  const episodeCount = Number(bookInfo?.episode_cnt || videoData?.episode_cnt || videoList.length || 0);
  const author = bookInfo?.author || videoData?.author || "";
  const status = bookInfo?.status || (bookInfo?.series_status === 1 ? t.detail.finished : undefined);

  if (error || (!bookInfo && !videoData && !title)) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <UnifiedErrorDisplay 
          title={t.detail.notFoundTitle}
          message={t.detail.notFoundRetryMessage}
          onRetry={() => router.push('/')}
          retryLabel={t.detail.backToHome}
        />
      </div>
    );
  }

  const firstEpisodeId = videoList[0]?.vid;

  // Extract categories / tags
  let tags: string[] = [];
  if (Array.isArray(bookInfo?.tags) && bookInfo.tags.length > 0) {
    tags = bookInfo.tags;
  } else {
    try {
      const rawSchema = bookInfo?.category_schema || videoData?.category_schema || bookInfo?.category_info;
      if (rawSchema) {
        const parsed = typeof rawSchema === "string" ? JSON.parse(rawSchema) : rawSchema;
        if (Array.isArray(parsed)) {
          tags = parsed.map((c: any) => c?.name || c?.Name).filter(Boolean);
        }
      }
    } catch {}
  }

  const handleStartWatch = (vid?: string) => {
    const targetVid = vid || firstEpisodeId || (videoList[0]?.vid ? String(videoList[0].vid) : String(params.bookId));
    const targetIndex = videoList.findIndex(v => String(v.vid) === String(targetVid));
    const token = createWatchToken({ 
      platform: 'melolo', 
      bookId: params.bookId, 
      episodeId: targetVid,
      episodeIndex: targetIndex !== -1 ? targetIndex : 0,
    });
    router.push(`/watch/melolo/${params.bookId}/${token}`);
  };

  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <div className="relative">
        {/* Background Blur */}
        <div className="absolute inset-0 overflow-hidden">
          <ProtectedCover
            src={optimizeBg(cover)}
            lazy={false}
            className="w-full h-full opacity-20 blur-3xl scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{t.detail.back}</span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
            {/* Poster with hover overlay */}
            <div className="relative group">
              <ProtectedCover
                src={optimizePoster(cover)}
                lazy={false}
                className="w-full max-w-[300px] aspect-[2/3] mx-auto rounded-2xl shadow-2xl"
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                <button
                  onClick={() => handleStartWatch()}
                  className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg"
                >
                  <Play className="w-5 h-5 fill-current" />
                  {t.detail.watchNow}
                </button>
              </div>
            </div>

            {/* Info */}
            <div className="space-y-6 relative overflow-hidden">
              <div>
                <ProtectedHeading level={1} className="text-3xl md:text-4xl font-bold font-display gradient-text mb-4">
                  {title}
                </ProtectedHeading>
                <DecoyShield seed={title} />
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Play className="w-4 h-4" />
                    <span>{episodeCount > 0 ? `${episodeCount} Episode` : "Episode"}</span>
                  </div>
                  {status && (
                    <div className="flex items-center gap-1.5">
                      <span className="bg-primary/10 text-primary text-xs font-medium px-2.5 py-0.5 rounded-full border border-primary/20">
                        {status}
                      </span>
                    </div>
                  )}
                  {author && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Author: {author}</span>
                    </div>
                  )}
                </div>

                {/* Categories / Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {tags.map((tag, idx) => (
                      <span key={idx} className="tag-pill text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="glass rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-2">{t.detail.synopsis}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {intro || t.detail.noSynopsis}
                </p>
              </div>

              {/* Watch Button */}
              <button
                onClick={() => handleStartWatch()}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-semibold text-primary-foreground transition-all hover:scale-105 shadow-lg"
                style={{ background: "var(--gradient-primary)" }}
              >
                <Play className="w-5 h-5 fill-current" />
                {t.detail.startWatching}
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

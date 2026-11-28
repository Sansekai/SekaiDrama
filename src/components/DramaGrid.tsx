import { UnifiedMediaCard } from "./UnifiedMediaCard";
import { DramaCardSkeleton } from "./DramaCardSkeleton";
import { ProtectedSection, ProtectedHeading } from "./ProtectedElements";
import type { Drama } from "@/types/drama";

interface DramaGridProps {
  dramas?: Drama[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
}

export function DramaGrid({ dramas, isLoading, title, subtitle }: DramaGridProps) {
  return (
    <ProtectedSection className="py-8">
      {(title || subtitle) && (
        <div className="mb-6">
          {title && (
            <ProtectedHeading level={2} className="font-display font-bold text-2xl md:text-3xl text-foreground">
              {title}
            </ProtectedHeading>
          )}
          {subtitle && (
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
      )}

      {/* UPDATED GRID TO MATCH REELSHORT/NETSHORT */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <DramaCardSkeleton key={i} index={i} />
            ))
          : dramas
              ?.filter((drama) => drama.bookId)
              .map((drama, index) => (
                <UnifiedMediaCard 
                  key={drama.bookId} 
                  index={index}
                  title={drama.bookName}
                  cover={drama.coverWap || drama.cover || ""}
                  link={`/detail/dramabox/${drama.bookId}`}
                  episodes={drama.chapterCount}
                  topLeftBadge={drama.corner ? {
                    text: drama.corner.name,
                    color: (drama.corner.name?.toLowerCase().includes("populer")) ? "#E52E2E" : (drama.corner.color || "#e5a00d")
                  } : null}
                  topRightBadge={drama.rankVo ? {
                    text: drama.rankVo.hotCode,
                    isTransparent: true
                  } : null}
                />
              ))}
      </div>

      {!isLoading && dramas?.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">Tidak ada drama ditemukan</p>
        </div>
      )}
    </ProtectedSection>
  );
}

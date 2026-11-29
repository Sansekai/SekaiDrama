"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { Search, X, Play } from "lucide-react";
import { useSearchDramas } from "@/hooks/useDramas";
import { useReelShortSearch } from "@/hooks/useReelShort";
import { useNetShortSearch } from "@/hooks/useNetShort";
import { useShortMaxSearch } from "@/hooks/useShortMax";
import { useMeloloSearch } from "@/hooks/useMelolo";
import { useFreeReelsSearch } from "@/hooks/useFreeReels";
import { useDramaNovaSearch } from "@/hooks/useDramaNova";
import { useGoodShortSearch } from "@/hooks/useGoodShort";
import { usePineDramaSearch } from "@/hooks/usePineDrama";
import { useFlickReelsSearch } from "@/hooks/useFlickReels";
import { usePlatform } from "@/hooks/usePlatform";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";
import { useDebounce } from "@/hooks/useDebounce";
import { usePathname } from "next/navigation";
import { optimizeThumb } from "@/lib/image-utils";
import {
  SafeRouteTrigger,
  ProtectedCover,
  ProtectedHeading,
  DecoyShield,
} from "./ProtectedElements";

export function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [platformModalOpen, setPlatformModalOpen] = useState(false);
  const debouncedQuery = useDebounce(searchQuery, 300);
  const normalizedQuery = debouncedQuery.trim().replace(/\s+/g, " ");

  // Platform context
  const { isPineDrama, isDramaBox, isReelShort, isShortMax, isNetShort, isMelolo, isFreeReels, isDramaNova, isGoodShort, isFlickReels, platformInfo, platforms, setPlatform } = usePlatform();
  const { displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);

  // Search based on platform
  const { data: dramaBoxResults, isLoading: isSearchingDramaBox, isError: isErrorDramaBox } = useSearchDramas(
    isDramaBox ? normalizedQuery : ""
  );
  const { data: reelShortResults, isLoading: isSearchingReelShort, isError: isErrorReelShort } = useReelShortSearch(
    isReelShort ? normalizedQuery : ""
  );
  const { data: netShortResults, isLoading: isSearchingNetShort, isError: isErrorNetShort } = useNetShortSearch(
    isNetShort ? normalizedQuery : ""
  );
  const { data: shortMaxResults, isLoading: isSearchingShortMax, isError: isErrorShortMax } = useShortMaxSearch(
    isShortMax ? normalizedQuery : ""
  );
  const { data: meloloResults, isLoading: isSearchingMelolo, isError: isErrorMelolo } = useMeloloSearch(
    isMelolo ? normalizedQuery : ""
  );

  const { data: freeReelsResults, isLoading: isSearchingFreeReels, isError: isErrorFreeReels } = useFreeReelsSearch(
    isFreeReels ? normalizedQuery : ""
  );

  const { data: dramaNovaResults, isLoading: isSearchingDramaNova, isError: isErrorDramaNova } = useDramaNovaSearch(
    isDramaNova ? normalizedQuery : ""
  );

  const { data: goodShortResults, isLoading: isSearchingGoodShort, isError: isErrorGoodShort } = useGoodShortSearch(
    isGoodShort ? normalizedQuery : ""
  );

  const { data: pineDramaResults, isLoading: isSearchingPineDrama, isError: isErrorPineDrama } = usePineDramaSearch(
    isPineDrama ? normalizedQuery : ""
  );

  const { data: flickReelsResults, isLoading: isSearchingFlickReels, isError: isErrorFlickReels } = useFlickReelsSearch(
    isFlickReels ? normalizedQuery : ""
  );

  const isSearching = isPineDrama
    ? isSearchingPineDrama
    : isDramaBox 
      ? isSearchingDramaBox 
      : isReelShort 
        ? isSearchingReelShort 
        : isShortMax
          ? isSearchingShortMax
          : isNetShort 
            ? isSearchingNetShort
              : isMelolo
                ? isSearchingMelolo
                : isFreeReels
                  ? isSearchingFreeReels
                  : isDramaNova
                    ? isSearchingDramaNova
                    : isGoodShort
                      ? isSearchingGoodShort
                      : isSearchingFlickReels;

  const isSearchError = isPineDrama
    ? isErrorPineDrama
    : isDramaBox
      ? isErrorDramaBox
      : isReelShort
        ? isErrorReelShort
        : isShortMax
          ? isErrorShortMax
          : isNetShort
            ? isErrorNetShort
            : isMelolo
              ? isErrorMelolo
              : isFreeReels
                ? isErrorFreeReels
                : isDramaNova
                  ? isErrorDramaNova
                  : isGoodShort
                    ? isErrorGoodShort
                    : isErrorFlickReels;

  // Search results processing
  const searchResults = isPineDrama
    ? pineDramaResults
    : isDramaBox 
      ? dramaBoxResults 
      : isReelShort 
        ? reelShortResults?.data 
        : isShortMax
          ? shortMaxResults?.data
          : isNetShort
            ? netShortResults?.data
            : isMelolo
              ? (
                  meloloResults?.data?.books ||
                  meloloResults?.data?.search_data?.flatMap((item: any) => item.books || []) ||
                  []
                ).filter((book: any) => book.thumb_url && book.thumb_url !== "")
              : isFreeReels
                ? freeReelsResults
                : isDramaNova
                  ? dramaNovaResults
                   : isGoodShort
                    ? goodShortResults
                    : isFlickReels
                      ? flickReelsResults?.data
                      : [];

  const handleSearchClose = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  // Hide header on watch pages for immersive video experience
  if (pathname?.startsWith("/watch")) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 group min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-base sm:text-xl gradient-text truncate">
              SekaiDrama
            </span>
          </Link>

          {/* Platform, Language & Search Controls */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {/* Platform Selector Button */}
            <button
              onClick={() => setPlatformModalOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-full bg-muted/50 hover:bg-muted/80 transition-colors border border-border/50"
            >
              <div className="relative w-4 h-4 sm:w-5 sm:h-5 rounded-md overflow-hidden flex-shrink-0">
                <Image
                  src={platformInfo.logo}
                  alt={platformInfo.name}
                  fill
                  className="object-cover"
                  sizes="20px"
                />
              </div>
              <span className="font-medium text-xs sm:text-sm text-foreground whitespace-nowrap max-w-[78px] sm:max-w-none truncate">
                {platformInfo.name}
              </span>
            </button>

            {/* Language Selector */}
            <LanguageSelector />

            <button
              onClick={() => setSearchOpen(true)}
              className="p-1.5 sm:p-2.5 rounded-xl hover:bg-muted/50 transition-colors"
              aria-label={t.header.searchAriaLabel}
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Search Overlay (Portal) */}
      {searchOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 bg-background z-[9999] overflow-hidden">
            <div className="container mx-auto px-4 py-6 h-[100dvh] flex flex-col">
              <div className="flex items-center gap-4 mb-6 flex-shrink-0">
                <div className="flex-1 relative min-w-0">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.header.searchPlaceholder(platformInfo.name)}
                    className="search-input pl-12"
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleSearchClose}
                  className="p-3 rounded-xl hover:bg-muted/50 transition-colors flex-shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Platform indicator */}
              <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                <span>{t.header.searchingIn}</span>
                <span className="px-2 py-1 rounded-full bg-primary/20 text-primary font-medium">
                  {platformInfo.name}
                </span>
              </div>

              {/* Search Results */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
                {isSearching && normalizedQuery && (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                )}

                {/* DramaBox Results */}
                {isDramaBox && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={drama.bookId}
                        to={`/detail/dramabox/${drama.bookId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.bookName}</ProtectedHeading>
                          {drama.protagonist && (
                            <p className="text-sm text-muted-foreground mt-1 truncate">{drama.protagonist}</p>
                          )}
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                            {drama.introduction}
                          </p>
                          {drama.tagNames && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.tagNames.slice(0, 3).map((tag: string) => (
                                <span key={tag} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={drama.bookName} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* ReelShort Results */}
                {isReelShort && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((book: any, index: number) => (
                      <SafeRouteTrigger
                        key={book.book_id}
                        to={`/detail/reelshort/${book.book_id}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(book.book_pic)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{book.book_title}</ProtectedHeading>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                            {book.special_desc}
                          </p>
                          {book.theme && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {book.theme.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {book.book_mark?.text && (
                            <span
                              className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold"
                              style={{
                                backgroundColor: book.book_mark.color || "#E52E2E",
                                color: book.book_mark.text_color || "#FFFFFF",
                              }}
                            >
                              {book.book_mark.text}
                            </span>
                          )}
                        </div>
                        <DecoyShield seed={book.book_title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* NetShort Results */}
                {isNetShort && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={drama.shortPlayId}
                        to={`/detail/netshort/${drama.shortPlayId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.title}</ProtectedHeading>
                          {drama.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {drama.description}
                            </p>
                          )}
                          {drama.labels && drama.labels.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.labels.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {drama.heatScore && (
                            <span className="inline-block mt-2 text-[10px] text-muted-foreground">
                              {drama.heatScore}
                            </span>
                          )}
                        </div>
                        <DecoyShield seed={drama.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* ShortMax Results */}
                {isShortMax && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={`${drama.shortPlayId}-${index}`}
                        to={`/detail/shortmax/${drama.shortPlayId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.title}</ProtectedHeading>
                          {drama.genre && drama.genre.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.genre.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={drama.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* Melolo Results */}
                {isMelolo && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((book: any, index: number) => (
                      <SafeRouteTrigger
                        key={book.book_id}
                        to={`/detail/melolo/${book.book_id}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="w-16 h-24 bg-muted rounded-xl flex-shrink-0 overflow-hidden">
                          {book.thumb_url ? (
                            <ProtectedCover
                              src={optimizeThumb(book.thumb_url)}
                              className="w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted">
                              <span className="text-xs text-muted-foreground">No Img</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{book.book_name}</ProtectedHeading>
                          {book.abstract && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {book.abstract}
                            </p>
                          )}
                          {(book.tags?.length || book.stat_infos?.length) ? (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                               <span className="tag-pill text-[10px]">
                                  {book.tags?.[0] || book.stat_infos?.[0]}
                               </span>
                            </div>
                          ) : null}
                        </div>
                        <DecoyShield seed={book.book_name} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}



                {/* FreeReels Results */}
                {isFreeReels && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((book: any, index: number) => (
                      <SafeRouteTrigger
                        key={book.key}
                        to={`/detail/freereels/${book.key}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(book.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{book.title}</ProtectedHeading>
                          {book.desc && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {book.desc}
                            </p>
                          )}
                          {book.content_tags && book.content_tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {book.content_tags.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={book.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* DramaNova Results */}
                {isDramaNova && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={drama.dramaId}
                        to={`/detail/dramanova/${drama.dramaId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.posterImgUrl)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.title}</ProtectedHeading>
                          {drama.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {drama.description}
                            </p>
                          )}
                          {drama.categoryNames && drama.categoryNames.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.categoryNames.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={drama.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* GoodShort Results */}
                {isGoodShort && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((book: any, index: number) => (
                      <SafeRouteTrigger
                        key={book.bookId}
                        to={`/detail/goodshort/${book.bookId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(book.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{book.bookName}</ProtectedHeading>
                          {book.introduction && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {book.introduction}
                            </p>
                          )}
                          {book.labels && book.labels.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {book.labels.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {book.viewCountDisplay && (
                            <span className="inline-block mt-2 text-[10px] text-muted-foreground">
                              👁 {book.viewCountDisplay}
                            </span>
                          )}
                        </div>
                        <DecoyShield seed={book.bookName} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* PineDrama Results */}
                {isPineDrama && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={drama.collection_id}
                        to={`/detail/pinedrama/${drama.collection_id}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.title}</ProtectedHeading>
                          {drama.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {drama.description}
                            </p>
                          )}
                          {drama.tags && drama.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.tags.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag.replace(/<\/?em>/g, "")}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={drama.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {/* FlickReels Results */}
                {isFlickReels && searchResults && searchResults.length > 0 && (
                  <div className="grid gap-3">
                    {searchResults.map((drama: any, index: number) => (
                      <SafeRouteTrigger
                        key={`${drama.playletId}-${index}`}
                        to={`/detail/flickreels/${drama.playletId}`}
                        onClick={handleSearchClose}
                        className="relative flex gap-4 p-4 rounded-2xl bg-card hover:bg-muted transition-all text-left animate-fade-up overflow-hidden"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <ProtectedCover
                          src={optimizeThumb(drama.cover)}
                          className="w-16 h-24 rounded-xl flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <ProtectedHeading level={3} className="font-display font-semibold text-foreground truncate">{drama.title}</ProtectedHeading>
                          {drama.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {drama.description}
                            </p>
                          )}
                          {drama.tags && drama.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {drama.tags.slice(0, 3).map((tag: string, idx: number) => (
                                <span key={idx} className="tag-pill text-[10px]">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <DecoyShield seed={drama.title} />
                      </SafeRouteTrigger>
                    ))}
                  </div>
                )}

                {!isSearching && isSearchError && normalizedQuery && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">{t.header.searchError(normalizedQuery, platformInfo.name)}</p>
                  </div>
                )}

                {!isSearching && !isSearchError && searchResults && searchResults.length === 0 && normalizedQuery && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">{t.header.searchEmpty(normalizedQuery, platformInfo.name)}</p>
                  </div>
                )}

                {!normalizedQuery && (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                    <p className="text-muted-foreground">{t.header.searchPrompt(platformInfo.name)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
      {/* Platform Selector Modal (Portal) */}
      {platformModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" onClick={() => setPlatformModalOpen(false)}>
            <div
              className="bg-card rounded-2xl shadow-2xl border border-border w-full max-w-lg max-h-[80vh] overflow-y-auto animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card rounded-t-2xl z-10">
                <h2 className="font-display font-bold text-lg text-foreground">{t.header.selectPlatform}</h2>
                <button
                  onClick={() => setPlatformModalOpen(false)}
                  className="p-2 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Platform Grid */}
              <div className="p-4">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {platforms.map((platform) => (
                    <button
                      key={platform.id}
                      onClick={() => {
                        setPlatform(platform.id);
                        setPlatformModalOpen(false);
                      }}
                      className={`
                        flex flex-col items-center gap-2 p-3 rounded-xl transition-all
                        ${platformInfo.id === platform.id
                          ? "bg-primary/15 ring-2 ring-primary shadow-md"
                          : "hover:bg-muted/50"
                        }
                      `}
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-sm bg-muted/30">
                        <Image
                          src={platform.logo}
                          alt={platform.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <span className={`text-xs font-medium text-center leading-tight line-clamp-1 ${
                        platformInfo.id === platform.id ? "text-primary" : "text-muted-foreground"
                      }`}>
                        {platform.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer — current platform */}
              <div className="p-4 border-t border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{t.header.platformsAvailable(platforms.length)}</span>
                <div className="flex items-center gap-2">
                  <div className="relative w-5 h-5 rounded-md overflow-hidden">
                    <Image
                      src={platformInfo.logo}
                      alt={platformInfo.name}
                      fill
                      className="object-cover"
                      sizes="20px"
                    />
                  </div>
                  <span className="text-sm font-medium text-foreground">{platformInfo.name}</span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}

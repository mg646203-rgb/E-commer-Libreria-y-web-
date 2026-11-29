import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { Book, CartFormat } from '../types';
import { useCart } from '../context/CartContext';
import { HeroSection } from '../components/HeroSection';
import { ReadingMapSection } from '../components/ReadingMapSection';
import { CatalogSection } from '../components/CatalogSection';

interface BooksApiResponse {
  items: Book[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  genres: string[];
}

interface HomePageProps {
  searchQuery: string;
  onResetSearch: () => void;
  onOpenBook: (id: number) => void;
  refreshSignal: number;
}

export function HomePage({
  searchQuery,
  onResetSearch,
  onOpenBook,
  refreshSignal
}: HomePageProps) {
  const { addItem } = useCart();

  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [allSnapshotBooks, setAllSnapshotBooks] = useState<Book[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [selectedFormat, setSelectedFormat] = useState('Todos');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(50000);
  const [sortBy, setSortBy] = useState('featured');
  const [selectedMood, setSelectedMood] = useState('');

  // Load initial snapshot for Hero & Reading Map
  useEffect(() => {
    apiRequest<BooksApiResponse>('/books?limit=24&sort=featured')
      .then((res) => {
        setAllSnapshotBooks(res.items);
        setFeaturedBooks(res.items.filter((b) => b.featured));
        setGenres(res.genres);
      })
      .catch(() => {});
  }, [refreshSignal]);

  const fetchPage = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '8',
        sort: sortBy,
        maxPrice: String(maxPrice)
      });
      if (selectedGenre !== 'Todos') params.set('genre', selectedGenre);
      if (selectedFormat !== 'Todos') params.set('format', selectedFormat);
      if (inStockOnly) params.set('inStock', 'true');
      if (selectedMood) params.set('mood', selectedMood);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      try {
        const res = await apiRequest<BooksApiResponse>(`/books?${params.toString()}`);
        setBooks((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setPage(res.page);
        setHasMore(res.hasMore);
        if (res.genres.length > 0) setGenres(res.genres);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedGenre, selectedFormat, inStockOnly, maxPrice, sortBy, selectedMood, searchQuery]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPage(1, false);
    }, 120);
    return () => clearTimeout(timer);
  }, [fetchPage, refreshSignal]);

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      void fetchPage(page + 1, true);
    }
  }, [fetchPage, hasMore, loadingMore, page]);

  const handleResetFilters = () => {
    setSelectedGenre('Todos');
    setSelectedFormat('Todos');
    setInStockOnly(false);
    setMaxPrice(50000);
    setSortBy('featured');
    setSelectedMood('');
    onResetSearch();
  };

  const handleQuickAdd = (book: Book, format: CartFormat) => {
    addItem(book, format, 1);
  };

  return (
    <main>
      <HeroSection featuredBooks={featuredBooks} onOpenBook={onOpenBook} />
      <ReadingMapSection
        allBooks={allSnapshotBooks}
        selectedMood={selectedMood}
        onSelectMood={setSelectedMood}
        onOpenBook={onOpenBook}
      />
      <CatalogSection
        books={books}
        genres={genres}
        total={total}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        selectedFormat={selectedFormat}
        onFormatChange={setSelectedFormat}
        inStockOnly={inStockOnly}
        onInStockChange={setInStockOnly}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        sortBy={sortBy}
        onSortChange={setSortBy}
        selectedMood={selectedMood}
        searchQuery={searchQuery}
        onResetFilters={handleResetFilters}
        onLoadMore={handleLoadMore}
        onOpenBook={onOpenBook}
        onQuickAdd={handleQuickAdd}
      />
    </main>
  );
}

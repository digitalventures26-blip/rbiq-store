export const PAGE_SIZE = 20;

// Same sort options as the current store. Values are sent to the API as ?sort=
export const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'popular', label: 'Popular' },
  { value: 'featured', label: 'Featured' },
  { value: 'top-rated', label: 'Top Rated' },
  { value: 'relevance', label: 'Relevance' },
  { value: 'latest', label: 'Sort by latest' },
  { value: 'oldest', label: 'Sort by oldest' },
  { value: 'price-asc', label: 'Price low to high' },
  { value: 'price-desc', label: 'Price high to low' },
  { value: 'discount-desc', label: 'Highest discount' },
  { value: 'discount-asc', label: 'Lowest discount' },
  { value: 'name-asc', label: 'Alphabetically, A-Z' },
  { value: 'name-desc', label: 'Alphabetically, Z-A' },
];
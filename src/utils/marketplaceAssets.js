export const PRODUCT_FALLBACK_IMAGE = '/images/product-fallback.jpg';

export const CATEGORY_LOCAL_IMAGES = Object.freeze({
  perfumes: '/images/cat-perfumes.jpg',
  watches: '/images/cat-watches.jpg',
  'action-figures': '/images/cat-figures.jpg',
  shoes: '/images/cat-shoes.jpg',
  collectibles: '/images/cat-collectibles.jpg',
  'lifestyle-products': '/images/cat-lifestyle.jpg'
});

export const HERO_LOCAL_IMAGES = Object.freeze({
  campaignBanner: '/images/hero-campaign.jpg',
  perfumeShowcase: '/images/hero-perfume.jpg',
  watchShowcase: '/images/hero-watch.jpg',
  chronoShowcase: '/images/hero-chrono.jpg',
  footwearShowcase: '/images/cat-shoes.jpg',
  teaShowcase: '/images/cat-lifestyle.jpg',
  figuresShowcase: '/images/cat-figures.jpg'
});

export function getCategoryImage(category) {
  if (!category) return PRODUCT_FALLBACK_IMAGE;
  const slug = typeof category === 'string' ? category : category.slug;
  if (slug && CATEGORY_LOCAL_IMAGES[slug]) {
    return CATEGORY_LOCAL_IMAGES[slug];
  }
  if (typeof category === 'object' && category.image) {
    return category.image;
  }
  return PRODUCT_FALLBACK_IMAGE;
}

export function getProductImage(product) {
  if (!product) return PRODUCT_FALLBACK_IMAGE;
  const primary =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    (typeof product.images?.[0] === 'string' ? product.images[0] : null);
  return primary || PRODUCT_FALLBACK_IMAGE;
}

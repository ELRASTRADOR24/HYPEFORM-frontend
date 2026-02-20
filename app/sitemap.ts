import { MetadataRoute } from 'next';
import { getFallbackProducts } from '@/data/products';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://hypeform.com';
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5001";

    // Static pages
    const routes = [
        '',
        '/shop',
        '/login',
        '/register',
        '/cart',
        '/wishlist',
        '/about',
        '/privacy',
        '/terms',
    ].map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: route === '' ? 1 : 0.8,
    }));

    // Dynamic Product Pages
    let products: any[] = [];
    try {
        const response = await fetch(`${apiUrl}/api/products`, {
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(5000) // Don't hang the build
        });

        if (response.ok) {
            products = await response.json();
            console.log(`Sitemap: Successfully fetched ${products.length} products from API.`);
        } else {
            console.warn(`Sitemap: API returned ${response.status}. Falling back to static data.`);
            products = getFallbackProducts();
        }
    } catch (error) {
        console.warn("Sitemap: Failed to fetch products from API, using fallback data. Details:", error instanceof Error ? error.message : error);
        products = getFallbackProducts();
    }

    const productRoutes = products.map((product: any) => ({
        url: `${baseUrl}/product/${product.id}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.9,
    }));

    return [...routes, ...productRoutes];
}
